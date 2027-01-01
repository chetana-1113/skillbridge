const express = require('express');
const { body } = require('express-validator');
const {
  getMyProfile,
  updateMyProfile,
  getUsers,
  getUserById,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { uploadAvatar } = require('../middleware/uploadMiddleware');
const validate = require('../middleware/validateMiddleware');
const { PROFICIENCY_LEVELS } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router.get('/profile', getMyProfile);

router.put(
  '/profile',
  uploadAvatar.single('avatar'),
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be between 2 and 80 characters.'),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Bio cannot exceed 500 characters.'),
    body('location')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Location cannot exceed 100 characters.'),
    body('experienceLevel')
      .optional()
      .isIn(PROFICIENCY_LEVELS)
      .withMessage('Invalid experience level.'),
  ],
  validate,
  updateMyProfile
);

router.get('/', getUsers);
router.get('/:id', getUserById);

module.exports = router;
