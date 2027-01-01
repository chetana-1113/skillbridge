const mongoose = require('mongoose');

const learningSessionSchema = new mongoose.Schema(
  {
    exchangeRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExchangeRequest',
      required: true,
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    topic: {
      type: String,
      default: '',
      trim: true,
      maxlength: [200, 'Topic cannot exceed 200 characters'],
    },
    scheduledDate: {
      type: Date,
      required: [true, 'Scheduled date and time are required'],
    },
    durationMinutes: {
      type: Number,
      default: 60,
      min: [15, 'Duration must be at least 15 minutes'],
      max: [480, 'Duration cannot exceed 480 minutes'],
    },
    meetingLink: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Meeting link cannot exceed 300 characters'],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled',
    },
  },
  {
    timestamps: true,
  }
);

learningSessionSchema.index({ participants: 1, scheduledDate: 1 });
learningSessionSchema.index({ exchangeRequest: 1 });

learningSessionSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('LearningSession', learningSessionSchema);
