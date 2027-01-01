const Skill = require('../models/Skill');
const User = require('../models/User');
const ExchangeRequest = require('../models/ExchangeRequest');
const LearningSession = require('../models/LearningSession');
const Review = require('../models/Review');
const { computeMatches } = require('../services/matchingService');

/**
 * @desc    Get personalized dashboard statistics, top matches, upcoming sessions & recent activities
 * @route   GET /api/dashboard
 * @access  Private
 */
const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      mySkills,
      candidateUsers,
      pendingReceived,
      pendingSent,
      acceptedExchanges,
      upcomingSessions,
      recentRequests,
      recentReviews,
    ] = await Promise.all([
      Skill.find({ user: userId }).sort({ createdAt: -1 }),
      User.find({ isActive: true, _id: { $ne: userId } }).select('-password'),
      ExchangeRequest.countDocuments({ receiver: userId, status: 'pending' }),
      ExchangeRequest.countDocuments({ sender: userId, status: 'pending' }),
      ExchangeRequest.countDocuments({
        $or: [{ sender: userId }, { receiver: userId }],
        status: 'accepted',
      }),
      LearningSession.find({
        participants: userId,
        status: 'scheduled',
        scheduledDate: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      })
        .populate('participants', 'name avatar')
        .sort({ scheduledDate: 1 })
        .limit(4),
      ExchangeRequest.find({
        $or: [{ sender: userId }, { receiver: userId }],
      })
        .populate('sender', 'name avatar')
        .populate('receiver', 'name avatar')
        .populate('offeredSkill', 'name')
        .populate('requestedSkill', 'name')
        .sort({ updatedAt: -1 })
        .limit(6),
      Review.find({ reviewee: userId })
        .populate('reviewer', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(3),
    ]);

    const candidateSkills = await Skill.find({
      user: { $in: candidateUsers.map((u) => u._id) },
    });

    const matches = computeMatches({
      currentUser: req.user,
      currentUserSkills: mySkills,
      candidateUsers,
      candidateSkills,
    });

    // Build chronological recent activities from real database records
    const activities = [];

    for (const skill of mySkills.slice(0, 3)) {
      activities.push({
        id: `skill-${skill._id}`,
        type: 'skill',
        title: `Added ${skill.type === 'teach' ? 'teaching' : 'learning'} skill: ${skill.name}`,
        subtitle: `${skill.category} • ${skill.proficiency}`,
        timestamp: skill.createdAt,
      });
    }

    for (const reqDoc of recentRequests) {
      const isSender = reqDoc.sender._id.toString() === userId.toString();
      const peerName = isSender ? reqDoc.receiver.name : reqDoc.sender.name;
      let actionText = '';
      if (reqDoc.isCompleted) {
        actionText = `Completed skill exchange with ${peerName}`;
      } else if (reqDoc.status === 'pending') {
        actionText = isSender
          ? `Sent exchange request to ${peerName}`
          : `Received exchange request from ${peerName}`;
      } else if (reqDoc.status === 'accepted') {
        actionText = `Accepted exchange with ${peerName}`;
      } else if (reqDoc.status === 'rejected') {
        actionText = `Exchange request with ${peerName} was rejected`;
      } else {
        actionText = `Cancelled exchange request with ${peerName}`;
      }

      activities.push({
        id: `req-${reqDoc._id}`,
        type: 'request',
        status: reqDoc.isCompleted ? 'completed' : reqDoc.status,
        title: actionText,
        subtitle: `${reqDoc.offeredSkill?.name || 'Skill'} ⇄ ${reqDoc.requestedSkill?.name || 'Skill'}`,
        timestamp: reqDoc.updatedAt,
      });
    }

    for (const review of recentReviews) {
      activities.push({
        id: `rev-${review._id}`,
        type: 'review',
        title: `${review.reviewer.name} rated you ${review.rating}/5`,
        subtitle: review.comment.slice(0, 80) + (review.comment.length > 80 ? '...' : ''),
        timestamp: review.createdAt,
      });
    }

    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.status(200).json({
      success: true,
      stats: {
        teachingSkills: mySkills.filter((s) => s.type === 'teach').length,
        learningSkills: mySkills.filter((s) => s.type === 'learn').length,
        availableMatches: matches.length,
        mutualMatches: matches.filter((m) => m.matchType === 'mutual').length,
        pendingRequests: pendingReceived + pendingSent,
        pendingReceived,
        pendingSent,
        acceptedExchanges,
        upcomingSessions: upcomingSessions.length,
        averageRating: req.user.averageRating || 0,
        reviewCount: req.user.reviewCount || 0,
      },
      topMatches: matches.slice(0, 4),
      upcomingSessions,
      recentActivities: activities.slice(0, 8),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
