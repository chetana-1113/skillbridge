const express = require('express');
const { body } = require('express-validator');
const {
  createRequest,
  getSentRequests,
  getReceivedRequests,
  getRequestHistory,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  completeRequest,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('receiverId').isMongoId().withMessage('Valid recipient user ID is required.'),
    body('offeredSkillId').isMongoId().withMessage('Valid offered skill ID is required.'),
    body('requestedSkillId').isMongoId().withMessage('Valid requested skill ID is required.'),
    body('message')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Message cannot exceed 500 characters.'),
  ],
  validate,
  createRequest
);

router.get('/sent', getSentRequests);
router.get('/received', getReceivedRequests);
router.get('/history', getRequestHistory);
router.patch('/:id/accept', acceptRequest);
router.patch('/:id/reject', rejectRequest);
router.patch('/:id/cancel', cancelRequest);
router.patch('/:id/complete', completeRequest);

module.exports = router;
