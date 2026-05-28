const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
exports.createProject = async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Please provide a project name' });
  }

  try {
    const project = await Project.create({
      name,
      description,
      creator: req.user.id,
      members: [{ user: req.user.id, role: 'Admin' }],
    });

    // Populate user info for responses
    const populated = await Project.findById(project._id).populate('members.user', 'username email avatar');

    return res.status(201).json({ success: true, project: populated });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error creating project', error: error.message });
  }
};

// @desc    Get all projects for current user
// @route   GET /api/projects
// @access  Private
exports.getProjects = async (req, res) => {
  try {
    // Find projects where user is in members list
    const projects = await Project.find({
      'members.user': req.user.id,
    })
      .populate('creator', 'username email avatar')
      .populate('members.user', 'username email avatar')
      .sort('-createdAt');

    return res.json({ success: true, projects });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error fetching projects', error: error.message });
  }
};

// @desc    Get specific project details + its tasks
// @route   GET /api/projects/:projectId
// @access  Private (checked by middleware checkProjectRole)
exports.getProjectById = async (req, res) => {
  try {
    // Project is pre-loaded by checkProjectRole middleware
    const project = await Project.findById(req.project._id)
      .populate('creator', 'username email avatar')
      .populate('members.user', 'username email avatar');

    // Fetch tasks for this project
    const tasks = await Task.find({ project: project._id })
      .populate('assignee', 'username email avatar')
      .populate('creator', 'username email avatar')
      .sort('createdAt');

    return res.json({
      success: true,
      project,
      role: req.projectRole, // Passed from middleware
      tasks,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error fetching project details', error: error.message });
  }
};

// @desc    Add a member to a project
// @route   POST /api/projects/:projectId/members
// @access  Private (Admin only)
exports.addMember = async (req, res) => {
  const { email } = req.body;
  const project = req.project; // From middleware

  if (!email) {
    return res.status(400).json({ success: false, message: 'Please provide user email to invite' });
  }

  try {
    const userToInvite = await User.findOne({ email });
    if (!userToInvite) {
      return res.status(404).json({ success: false, message: 'User with this email not found' });
    }

    // Check if user is already a member
    const isMember = project.members.some(
      (m) => m.user.toString() === userToInvite._id.toString()
    );

    if (isMember) {
      return res.status(400).json({ success: false, message: 'User is already a member of this project' });
    }

    // Add member
    project.members.push({ user: userToInvite._id, role: 'Member' });
    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('creator', 'username email avatar')
      .populate('members.user', 'username email avatar');

    return res.json({ success: true, project: updatedProject });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error adding member', error: error.message });
  }
};

// @desc    Update member role (Admin/Member)
// @route   PUT /api/projects/:projectId/members/:userId
// @access  Private (Admin only)
exports.updateMemberRole = async (req, res) => {
  const { role } = req.body;
  const project = req.project; // From middleware
  const { userId } = req.params;

  if (!role || !['Admin', 'Member'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid role (Admin or Member)' });
  }

  try {
    const member = project.members.find(
      (m) => m.user.toString() === userId
    );

    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found in this project' });
    }

    // Cannot demote project creator
    if (project.creator.toString() === userId) {
      return res.status(400).json({ success: false, message: 'Cannot update role of the project creator' });
    }

    member.role = role;
    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('creator', 'username email avatar')
      .populate('members.user', 'username email avatar');

    return res.json({ success: true, project: updatedProject });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error updating member role', error: error.message });
  }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:projectId/members/:userId
// @access  Private (Admin only)
exports.removeMember = async (req, res) => {
  const project = req.project; // From middleware
  const { userId } = req.params;

  try {
    const memberIndex = project.members.findIndex(
      (m) => m.user.toString() === userId
    );

    if (memberIndex === -1) {
      return res.status(404).json({ success: false, message: 'Member not found in this project' });
    }

    // Cannot remove creator
    if (project.creator.toString() === userId) {
      return res.status(400).json({ success: false, message: 'Cannot remove the project creator' });
    }

    project.members.splice(memberIndex, 1);
    await project.save();

    // Also unassign tasks in this project assigned to this user
    await Task.updateMany(
      { project: project._id, assignee: userId },
      { $unset: { assignee: '' } }
    );

    const updatedProject = await Project.findById(project._id)
      .populate('creator', 'username email avatar')
      .populate('members.user', 'username email avatar');

    return res.json({ success: true, project: updatedProject });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error removing member', error: error.message });
  }
};
