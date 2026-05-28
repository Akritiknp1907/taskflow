const express = require('express');
const router = express.Router();
const {
  createTask,
  updateTask,
  deleteTask,
  addComment,
} = require('../controllers/taskController');
const { protect, checkProjectRole } = require('../middleware/authMiddleware');

router.use(protect); // All task routes require authentication

// Create task: Requires Admin role on the project (passed in req.body.projectId)
router.post('/', checkProjectRole(['Admin']), createTask);

// Task-specific actions: Roles verified using the task ID to trace back to project
router.put('/:taskId', checkProjectRole(['Admin', 'Member']), updateTask);
router.delete('/:taskId', checkProjectRole(['Admin']), deleteTask);
router.post('/:taskId/comments', checkProjectRole(['Admin', 'Member']), addComment);

module.exports = router;
