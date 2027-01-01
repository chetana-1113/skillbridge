const Skill = require('../models/Skill');
const { SKILL_CATEGORIES, PROFICIENCY_LEVELS, AVAILABILITY_SLOTS } = require('../utils/constants');

/**
 * @desc    Get skill metadata (categories, proficiency levels, availability slots)
 * @route   GET /api/skills/meta
 * @access  Public
 */
const getSkillMeta = (_req, res) => {
  res.status(200).json({
    success: true,
    categories: SKILL_CATEGORIES,
    proficiencyLevels: PROFICIENCY_LEVELS,
    availabilitySlots: AVAILABILITY_SLOTS,
  });
};

/**
 * @desc    Add a new teaching or learning skill for the logged-in user
 * @route   POST /api/skills
 * @access  Private
 */
const createSkill = async (req, res, next) => {
  try {
    const { name, category, type, proficiency, description } = req.body;

    const skill = await Skill.create({
      user: req.user._id,
      name: name.trim(),
      category,
      type,
      proficiency: proficiency || 'Intermediate',
      description: description ? description.trim() : '',
    });

    const populated = await Skill.findById(skill._id).populate(
      'user',
      'name location avatar experienceLevel averageRating reviewCount'
    );

    res.status(201).json({
      success: true,
      message: `Added "${skill.name}" to your ${skill.type === 'teach' ? 'teaching' : 'learning'} skills.`,
      skill: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get skills with optional filters (mine, userId, type, category, search, proficiency)
 * @route   GET /api/skills
 * @access  Private
 */
const getSkills = async (req, res, next) => {
  try {
    const { mine, userId, type, category, search, proficiency, excludeMe } = req.query;
    const query = {};

    if (mine === 'true') {
      query.user = req.user._id;
    } else if (userId) {
      query.user = userId;
    } else if (excludeMe === 'true') {
      query.user = { $ne: req.user._id };
    }

    if (type && ['teach', 'learn'].includes(type)) {
      query.type = type;
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (proficiency && proficiency !== 'All') {
      query.proficiency = proficiency;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    let skills = await Skill.find(query)
      .populate('user', 'name location avatar experienceLevel averageRating reviewCount isActive')
      .sort({ createdAt: -1 });

    // Hide skills belonging to deactivated users on community listings
    if (mine !== 'true' && req.user.role !== 'admin') {
      skills = skills.filter((s) => s.user && s.user.isActive !== false);
    }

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
 * @desc    Update an existing skill owned by the logged-in user
 * @route   PUT /api/skills/:id
 * @access  Private
 */
const updateSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.',
      });
    }

    if (skill.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own skills.',
      });
    }

    const { name, category, type, proficiency, description } = req.body;
    if (name !== undefined) skill.name = name.trim();
    if (category !== undefined) skill.category = category;
    if (type !== undefined) skill.type = type;
    if (proficiency !== undefined) skill.proficiency = proficiency;
    if (description !== undefined) skill.description = description.trim();

    await skill.save();

    const populated = await Skill.findById(skill._id).populate(
      'user',
      'name location avatar experienceLevel averageRating reviewCount'
    );

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully.',
      skill: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a skill owned by the logged-in user
 * @route   DELETE /api/skills/:id
 * @access  Private
 */
const deleteSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.',
      });
    }

    if (skill.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own skills.',
      });
    }

    await skill.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Skill deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSkillMeta,
  createSkill,
  getSkills,
  updateSkill,
  deleteSkill,
};
