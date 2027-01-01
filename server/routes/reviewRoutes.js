const express = require('express');
const { body } = require('express-validator');
const {
  createReview,
  getMyReviewOverview,
  getReviewsForUser,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my-overview', getMyReviewOverview);

router.post(
  '/',
  [
    body('exchangeRequestId').isMongoId().withMessage('Valid completed exchange ID is required.'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be a whole number from 1 to 5.'),
    body('comment')
      .trim()
      .isLength({ min: 5, max: 600 })
      .withMessage('Feedback must be between 5 and 600 characters.'),
  ],
  validate,
  createReview
);

router.get('/:userId', getReviewsForUser);

module.exports = router;
