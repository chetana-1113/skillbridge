const Review = require('../models/Review');
const User = require('../models/User');
const ExchangeRequest = require('../models/ExchangeRequest');

/**
 * Recalculate and persist a user's average rating and review count from real Review documents.
 */
const recalculateUserRating = async (userId) => {
  const stats = await Review.aggregate([
    { $match: { reviewee: userId } },
    {
      $group: {
        _id: '$reviewee',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  const averageRating = stats.length > 0 ? Math.round(stats[0].averageRating * 10) / 10 : 0;
  const reviewCount = stats.length > 0 ? stats[0].reviewCount : 0;

  await User.findByIdAndUpdate(userId, { averageRating, reviewCount });
  return { averageRating, reviewCount };
};

/**
 * @desc    Submit a review & rating (1-5) for a completed exchange
 * @route   POST /api/reviews
 * @access  Private
 */
const createReview = async (req, res, next) => {
  try {
    const { exchangeRequestId, rating, comment } = req.body;

    const exchange = await ExchangeRequest.findById(exchangeRequestId);
    if (!exchange) {
      return res.status(404).json({
        success: false,
        message: 'Exchange request not found.',
      });
    }

    const userId = req.user._id.toString();
    const isSender = exchange.sender.toString() === userId;
    const isReceiver = exchange.receiver.toString() === userId;

    if (!isSender && !isReceiver) {
      return res.status(403).json({
        success: false,
        message: 'Only participants in this exchange can leave a review.',
      });
    }

    if (exchange.status !== 'accepted' || !exchange.isCompleted) {
      return res.status(400).json({
        success: false,
        message: 'You can only review an exchange after it is marked as completed.',
      });
    }

    const existing = await Review.findOne({
      exchangeRequest: exchange._id,
      reviewer: req.user._id,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted a review for this completed exchange.',
      });
    }

    const revieweeId = isSender ? exchange.receiver : exchange.sender;

    const review = await Review.create({
      exchangeRequest: exchange._id,
      reviewer: req.user._id,
      reviewee: revieweeId,
      rating: Number(rating),
      comment: comment.trim(),
    });

    const updatedStats = await recalculateUserRating(revieweeId);

    const populated = await Review.findById(review._id)
      .populate('reviewer', 'name avatar location')
      .populate('reviewee', 'name avatar location averageRating reviewCount')
      .populate({
        path: 'exchangeRequest',
        populate: [
          { path: 'offeredSkill', select: 'name category' },
          { path: 'requestedSkill', select: 'name category' },
        ],
      });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully. Thank you for your feedback!',
      review: populated,
      revieweeStats: updatedStats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get completed exchanges eligible for review by the logged-in user + reviews written/received
 * @route   GET /api/reviews/my-overview
 * @access  Private
 */
const getMyReviewOverview = async (req, res, next) => {
  try {
    const [completedExchanges, writtenReviews, receivedReviews] = await Promise.all([
      ExchangeRequest.find({
        $or: [{ sender: req.user._id }, { receiver: req.user._id }],
        status: 'accepted',
        isCompleted: true,
      })
        .populate('sender', 'name avatar location averageRating')
        .populate('receiver', 'name avatar location averageRating')
        .populate('offeredSkill', 'name category')
        .populate('requestedSkill', 'name category')
        .sort({ completedAt: -1 }),
      Review.find({ reviewer: req.user._id })
        .populate('reviewee', 'name avatar location')
        .populate({
          path: 'exchangeRequest',
          populate: [
            { path: 'offeredSkill', select: 'name category' },
            { path: 'requestedSkill', select: 'name category' },
          ],
        })
        .sort({ createdAt: -1 }),
      Review.find({ reviewee: req.user._id })
        .populate('reviewer', 'name avatar location')
        .populate({
          path: 'exchangeRequest',
          populate: [
            { path: 'offeredSkill', select: 'name category' },
            { path: 'requestedSkill', select: 'name category' },
          ],
        })
        .sort({ createdAt: -1 }),
    ]);

    const reviewedExchangeIds = new Set(
      writtenReviews.map((r) => r.exchangeRequest?._id?.toString() || r.exchangeRequest?.toString())
    );

    const pendingToReview = completedExchanges.filter(
      (ex) => !reviewedExchangeIds.has(ex._id.toString())
    );

    res.status(200).json({
      success: true,
      averageRating: req.user.averageRating || 0,
      reviewCount: req.user.reviewCount || 0,
      pendingToReview,
      writtenReviews,
      receivedReviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all reviews for a specific user plus their average rating
 * @route   GET /api/reviews/:userId
 * @access  Private
 */
const getReviewsForUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select('name averageRating reviewCount');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name avatar location')
      .populate({
        path: 'exchangeRequest',
        populate: [
          { path: 'offeredSkill', select: 'name category' },
          { path: 'requestedSkill', select: 'name category' },
        ],
      })
      .sort({ createdAt: -1 });

    const averageRating =
      reviews.length > 0
        ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
        : 0;

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        averageRating,
        reviewCount: reviews.length,
      },
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getMyReviewOverview,
  getReviewsForUser,
};
