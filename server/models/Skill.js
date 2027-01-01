const mongoose = require('mongoose');
const { SKILL_CATEGORIES, PROFICIENCY_LEVELS } = require('../utils/constants');

const skillSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      minlength: [2, 'Skill name must be at least 2 characters'],
      maxlength: [60, 'Skill name cannot exceed 60 characters'],
    },
    nameNormalized: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Skill category is required'],
      enum: SKILL_CATEGORIES,
    },
    type: {
      type: String,
      required: [true, 'Skill type (teach or learn) is required'],
      enum: ['teach', 'learn'],
    },
    proficiency: {
      type: String,
      required: [true, 'Proficiency level is required'],
      enum: PROFICIENCY_LEVELS,
      default: 'Intermediate',
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [400, 'Description cannot exceed 400 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate skill entries of the same type for the same user
skillSchema.index({ user: 1, nameNormalized: 1, type: 1 }, { unique: true });
skillSchema.index({ category: 1, type: 1 });
skillSchema.index({ nameNormalized: 1, type: 1 });

skillSchema.pre('validate', function normalizeName(next) {
  if (this.name) {
    this.nameNormalized = this.name.trim().toLowerCase().replace(/\s+/g, ' ');
  }
  next();
});

skillSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Skill', skillSchema);
