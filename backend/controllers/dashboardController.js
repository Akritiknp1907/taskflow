const Project = require('../models/Project');
const Task = require('../models/Task');

// @desc    Get dashboard stats for current user
// @route   GET /api/dashboard/stats
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Get all projects where current user is a member or creator
    const projects = await Project.find({
      'members.user': req.user.id,
    });

    const projectIds = projects.map((p) => p._id);

    if (projectIds.length === 0) {
      return res.json({
        success: true,
        stats: {
          totalProjects: 0,
          totalTasks: 0,
          todoTasks: 0,
          inProgressTasks: 0,
          inReviewTasks: 0,
          completedTasks: 0,
          overdueTasksCount: 0,
          highPriorityTasksCount: 0,
        },
        myTasks: [],
        overdueTasks: [],
      });
    }

    // 2. Find all tasks in those projects
    const tasks = await Task.find({ project: { $in: projectIds } })
      .populate('project', 'name')
      .populate('assignee', 'username email avatar')
      .populate('creator', 'username email avatar')
      .sort('dueDate');

    const now = new Date();

    // Calculations
    const totalProjects = projectIds.length;
    const totalTasks = tasks.length;
    
    const todoTasks = tasks.filter((t) => t.status === 'Todo').length;
    const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
    const inReviewTasks = tasks.filter((t) => t.status === 'In Review').length;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;

    // Overdue tasks: status !== Completed and dueDate is in past
    const overdueTasksList = tasks.filter(
      (t) => t.status !== 'Completed' && t.dueDate && new Date(t.dueDate) < now
    );
    const overdueTasksCount = overdueTasksList.length;

    // High Priority Tasks (not completed)
    const highPriorityTasksCount = tasks.filter(
      (t) => t.status !== 'Completed' && t.priority === 'High'
    ).length;

    // Tasks assigned to current user
    const myTasks = tasks.filter(
      (t) => t.assignee && t.assignee._id.toString() === req.user.id.toString()
    );

    return res.json({
      success: true,
      stats: {
        totalProjects,
        totalTasks,
        todoTasks,
        inProgressTasks,
        inReviewTasks,
        completedTasks,
        overdueTasksCount,
        highPriorityTasksCount,
      },
      myTasks,
      overdueTasks: overdueTasksList,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error generating dashboard statistics', error: error.message });
  }
};
