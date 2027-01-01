const express = require('express');
const { body } = require('express-validator');
const {
  createSession,
  getSessions,
  updateSession,
  deleteSession,
} = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('exchangeRequestId').isMongoId().withMessage('Valid accepted exchange ID is required.'),
    body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be between 3 and 120 characters.'),
    body('scheduledDate').isISO8601().withMessage('Please provide a valid date and time.'),
    body('durationMinutes')
      .optional()
      .isInt({ min: 15, max: 480 })
      .withMessage('Duration must be between 15 and 480 minutes.'),
  ],
  validate,
  createSession
);

router.get('/', getSessions);
router.patch('/:id', updateSession);
router.delete('/:id', deleteSession);

module.exports = router;
