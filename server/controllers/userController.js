const User = require('../models/User');
const Skill = require('../models/Skill');
const Review = require('../models/Review');

/**
 * @desc    Get the logged-in user's full profile with teaching & learning skills
 * @route   GET /api/users/profile
 * @access  Private
 */
const getMyProfile = async (req, res, next) => {
  try {
    const skills = await Skill.find({ user: req.user._id }).sort({ createdAt: -1 });
    const reviews = await Review.find({ reviewee: req.user._id })
      .populate('reviewer', 'name avatar location')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      user: req.user.toJSON(),
      skills,
      teachingSkills: skills.filter((s) => s.type === 'teach'),
      learningSkills: skills.filter((s) => s.type === 'learn'),
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update the logged-in user's profile details (supports optional avatar upload)
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateMyProfile = async (req, res, next) => {
  try {
    const { name, bio, location, experienceLevel, availability, removeAvatar } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name !== undefined) user.name = name.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (location !== undefined) user.location = location.trim();
    if (experienceLevel !== undefined) user.experienceLevel = experienceLevel;

    if (availability !== undefined) {
      if (Array.isArray(availability)) {
        user.availability = availability;
      } else if (typeof availability === 'string') {
        try {
          const parsed = JSON.parse(availability);
          user.availability = Array.isArray(parsed) ? parsed : [];
        } catch {
          user.availability = availability
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        }
      }
    }

    if (removeAvatar === true || removeAvatar === 'true') {
      user.avatar = '';
    }

    // If a file was uploaded via multipart/form-data, encode as Base64 data URL
    if (req.file) {
      const base64 = req.file.buffer.toString('base64');
      user.avatar = `data:${req.file.mimetype};base64,${base64}`;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    List active community users with their teaching/learning skills
 * @route   GET /api/users
 * @access  Private
 */
const getUsers = async (req, res, next) => {
  try {
    const { search, category, experienceLevel } = req.query;
    const query = { isActive: true, _id: { $ne: req.user._id } };

    if (experienceLevel && experienceLevel !== 'All') {
      query.experienceLevel = experienceLevel;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: regex }, { location: regex }, { bio: regex }];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ averageRating: -1, createdAt: -1 });

    const userIds = users.map((u) => u._id);
    const skillQuery = { user: { $in: userIds } };
    const skills = await Skill.find(skillQuery).sort({ createdAt: -1 });

    const skillMap = new Map();
    for (const s of skills) {
      const key = s.user.toString();
      if (!skillMap.has(key)) skillMap.set(key, { teach: [], learn: [] });
      skillMap.get(key)[s.type].push(s);
    }

    let results = users.map((u) => {
      const s = skillMap.get(u._id.toString()) || { teach: [], learn: [] };
      return {
        ...u.toJSON(),
        teachingSkills: s.teach,
        learningSkills: s.learn,
      };
    });

    if (category && category !== 'All') {
      results = results.filter(
        (u) =>
          u.teachingSkills.some((s) => s.category === category) ||
          u.learningSkills.some((s) => s.category === category)
      );
    }

    res.status(200).json({
      success: true,
      count: results.length,
      users: results,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a specific user's public profile, skills, and reviews
 * @route   GET /api/users/:id
 * @access  Private
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user || (!user.isActive && req.user.role !== 'admin')) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const [skills, reviews] = await Promise.all([
      Skill.find({ user: user._id }).sort({ createdAt: -1 }),
      Review.find({ reviewee: user._id })
        .populate('reviewer', 'name avatar location')
        .sort({ createdAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      user: user.toJSON(),
      skills,
      teachingSkills: skills.filter((s) => s.type === 'teach'),
      learningSkills: skills.filter((s) => s.type === 'learn'),
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getUsers,
  getUserById,
};
