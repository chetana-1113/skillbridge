const express = require('express');
const { body } = require('express-validator');
const {
  getAdminDashboard,
  getAdminUsers,
  updateUserStatus,
  getAdminSkills,
  getAdminRequests,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.patch(
  '/users/:id/status',
  [body('isActive').isBoolean().withMessage('isActive must be true or false.')],
  validate,
  updateUserStatus
);
router.get('/skills', getAdminSkills);
router.get('/requests', getAdminRequests);

module.exports = router;
