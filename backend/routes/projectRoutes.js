const express = require('express');
const router = express.Router();
const {
  createProject,
  getProjects,
  getProjectById,
  addMember,
  updateMemberRole,
  removeMember,
} = require('../controllers/projectController');
const { protect, checkProjectRole } = require('../middleware/authMiddleware');

router.use(protect); // All project routes require authentication

router.post('/', createProject);
router.get('/', getProjects);

// Project specific member actions, verified using checkProjectRole
router.get('/:projectId', checkProjectRole(['Admin', 'Member']), getProjectById);
router.post('/:projectId/members', checkProjectRole(['Admin']), addMember);
router.put('/:projectId/members/:userId', checkProjectRole(['Admin']), updateMemberRole);
router.delete('/:projectId/members/:userId', checkProjectRole(['Admin']), removeMember);

module.exports = router;
