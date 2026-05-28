const Task = require('../models/Task');
const Project = require('../models/Project');

// Helper to get fully populated task
const getPopulatedTask = async (taskId) => {
  return await Task.findById(taskId)
    .populate('assignee', 'username email avatar')
    .populate('creator', 'username email avatar')
    .populate('comments.user', 'username email avatar');
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private (Admin only)
exports.createTask = async (req, res) => {
  const { title, description, projectId, status, priority, dueDate, assigneeId } = req.body;

  if (!title || !projectId) {
    return res.status(400).json({ success: false, message: 'Please provide task title and project ID' });
  }

  try {
    // Validate project member
    const project = req.project; // Pre-loaded by middleware checkProjectRole('Admin')
    
    let taskData = {
      title,
      description,
      project: projectId,
      status: status || 'Todo',
      priority: priority || 'Medium',
      creator: req.user.id,
    };

    if (dueDate) {
      taskData.dueDate = dueDate;
    }

    if (assigneeId) {
      // Check if assignee is member of project
      const isMember = project.members.some(
        (m) => m.user.toString() === assigneeId.toString()
      );
      if (!isMember) {
        return res.status(400).json({ success: false, message: 'Assignee must be a member of this project' });
      }
      taskData.assignee = assigneeId;
    }

    const task = await Task.create(taskData);
    const populated = await getPopulatedTask(task._id);

    return res.status(201).json({ success: true, task: populated });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error creating task', error: error.message });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:taskId
// @access  Private (Admin or Member)
exports.updateTask = async (req, res) => {
  const { title, description, status, priority, dueDate, assigneeId } = req.body;
  const projectRole = req.projectRole; // Attached by checkProjectRole middleware
  const task = req.task; // Attached by checkProjectRole middleware

  try {
    // Member Role check - Members can only update task status
    if (projectRole === 'Member') {
      const updates = Object.keys(req.body);
      const isOnlyStatusUpdate = updates.every((key) => key === 'status' || key === 'projectId');
      
      if (!isOnlyStatusUpdate) {
        return res.status(403).json({
          success: false,
          message: 'Access Denied. Members are only authorized to change task status.',
        });
      }
    }

    // Apply updates if Admin, or if only updating status
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    
    if (assigneeId !== undefined) {
      if (assigneeId === null || assigneeId === '') {
        task.assignee = undefined;
      } else {
        // Verify assignee is part of project members
        const isMember = req.project.members.some(
          (m) => m.user.toString() === assigneeId.toString()
        );
        if (!isMember) {
          return res.status(400).json({ success: false, message: 'Assignee must be a member of this project' });
        }
        task.assignee = assigneeId;
      }
    }

    await task.save();
    const populated = await getPopulatedTask(task._id);

    return res.json({ success: true, task: populated });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error updating task', error: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:taskId
// @access  Private (Admin only)
exports.deleteTask = async (req, res) => {
  const task = req.task; // Loaded by middleware checkProjectRole('Admin')

  try {
    await Task.findByIdAndDelete(task._id);
    return res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error deleting task', error: error.message });
  }
};

// @desc    Add comment to a task
// @route   POST /api/tasks/:taskId/comments
// @access  Private (Admin or Member)
exports.addComment = async (req, res) => {
  const { text } = req.body;
  const task = req.task; // Loaded by checkProjectRole

  if (!text || text.trim() === '') {
    return res.status(400).json({ success: false, message: 'Please provide comment text' });
  }

  try {
    task.comments.push({
      user: req.user.id,
      text,
    });

    await task.save();
    const populated = await getPopulatedTask(task._id);

    return res.json({ success: true, task: populated });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error adding comment', error: error.message });
  }
};
