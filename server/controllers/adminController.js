const User = require('../models/User');
const Skill = require('../models/Skill');
const ExchangeRequest = require('../models/ExchangeRequest');
const LearningSession = require('../models/LearningSession');
const Review = require('../models/Review');

/**
 * @desc    Get platform-wide statistics for the admin dashboard
 * @route   GET /api/admin/dashboard
 * @access  Private / Admin
 */
const getAdminDashboard = async (_req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalSkills,
      teachingSkills,
      learningSkills,
      totalRequests,
      pendingRequests,
      acceptedRequests,
      completedRequests,
      totalSessions,
      totalReviews,
      topCategories,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      Skill.countDocuments(),
      Skill.countDocuments({ type: 'teach' }),
      Skill.countDocuments({ type: 'learn' }),
      ExchangeRequest.countDocuments(),
      ExchangeRequest.countDocuments({ status: 'pending' }),
      ExchangeRequest.countDocuments({ status: 'accepted' }),
      ExchangeRequest.countDocuments({ isCompleted: true }),
      LearningSession.countDocuments(),
      Review.countDocuments(),
      Skill.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      User.find().select('-password').sort({ createdAt: -1 }).limit(5),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
        totalSkills,
        teachingSkills,
        learningSkills,
        totalRequests,
        pendingRequests,
        acceptedRequests,
        completedRequests,
        totalSessions,
        totalReviews,
      },
      topCategories: topCategories.map((c) => ({ category: c._id, count: c.count })),
      recentUsers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    List all registered users (with skill counts) for admin moderation
 * @route   GET /api/admin/users
 * @access  Private / Admin
 */
const getAdminUsers = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const query = {};

    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: regex }, { email: regex }, { location: regex }];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    const skillCounts = await Skill.aggregate([
      {
        $group: {
          _id: '$user',
          teachCount: { $sum: { $cond: [{ $eq: ['$type', 'teach'] }, 1, 0] } },
          learnCount: { $sum: { $cond: [{ $eq: ['$type', 'learn'] }, 1, 0] } },
        },
      },
    ]);

    const countMap = new Map(skillCounts.map((c) => [c._id.toString(), c]));
    const data = users.map((u) => {
      const counts = countMap.get(u._id.toString()) || { teachCount: 0, learnCount: 0 };
      return {
        ...u.toJSON(),
        teachCount: counts.teachCount,
        learnCount: counts.learnCount,
      };
    });

    res.status(200).json({
      success: true,
      count: data.length,
      users: data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Activate or deactivate a user account
 * @route   PATCH /api/admin/users/:id/status
 * @access  Private / Admin
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const target = await User.findById(req.params.id);

    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (target._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own admin account.',
      });
    }

    target.isActive = Boolean(isActive);
    await target.save();

    res.status(200).json({
      success: true,
      message: `User account ${target.isActive ? 'reactivated' : 'deactivated'} successfully.`,
      user: target.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    View all skills across the platform
 * @route   GET /api/admin/skills
 * @access  Private / Admin
 */
const getAdminSkills = async (_req, res, next) => {
  try {
    const skills = await Skill.find()
      .populate('user', 'name email isActive')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: skills.length,
      skills,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    View all exchange requests across the platform
 * @route   GET /api/admin/requests
 * @access  Private / Admin
 */
const getAdminRequests = async (_req, res, next) => {
  try {
    const requests = await ExchangeRequest.find()
      .populate('sender', 'name email')
      .populate('receiver', 'name email')
      .populate('offeredSkill', 'name category')
      .populate('requestedSkill', 'name category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getAdminUsers,
  updateUserStatus,
  getAdminSkills,
  getAdminRequests,
};
