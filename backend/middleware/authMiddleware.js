const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');

// Protect routes - Verify JWT Token
exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_key_taskflow_123!');
    req.user = await User.findById(decoded.id);
    
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found with this token' });
    }
    
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token is invalid or has expired' });
  }
};

// Check if user is a member of the project and has one of the allowed roles
exports.checkProjectRole = (allowedRoles = ['Admin', 'Member']) => {
  return async (req, res, next) => {
    try {
      let projectId = req.params.projectId || req.body.projectId;

      // If we are modifying a task, we need to query the project from the task
      if (req.params.taskId) {
        const task = await Task.findById(req.params.taskId);
        if (!task) {
          return res.status(404).json({ success: false, message: 'Task not found' });
        }
        projectId = task.project;
        req.task = task; // Attach task to req for convenience
      }

      if (!projectId) {
        return res.status(400).json({ success: false, message: 'Project ID is required' });
      }

      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      // Check if user is creator (is always Admin)
      const isCreator = project.creator.toString() === req.user.id.toString();
      
      // Find user role in project
      const member = project.members.find(
        (m) => m.user.toString() === req.user.id.toString()
      );

      if (!member && !isCreator) {
        return res.status(403).json({ success: false, message: 'You are not a member of this project' });
      }

      const userRole = isCreator ? 'Admin' : member.role;

      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Requires one of these roles: [${allowedRoles.join(', ')}]. Your role: ${userRole}`,
        });
      }

      req.project = project;
      req.projectRole = userRole;
      next();
    } catch (error) {
      console.error('Error in checkProjectRole middleware:', error);
      return res.status(500).json({ success: false, message: 'Authorization check failed', error: error.message });
    }
  };
};
