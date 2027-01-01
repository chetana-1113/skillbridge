const LearningSession = require('../models/LearningSession');
const ExchangeRequest = require('../models/ExchangeRequest');

const SESSION_POPULATE = [
  { path: 'participants', select: 'name email avatar location' },
  { path: 'createdBy', select: 'name' },
  {
    path: 'exchangeRequest',
    populate: [
      { path: 'offeredSkill', select: 'name category' },
      { path: 'requestedSkill', select: 'name category' },
      { path: 'sender', select: 'name' },
      { path: 'receiver', select: 'name' },
    ],
  },
];

/**
 * @desc    Schedule a learning session linked to an accepted exchange request
 * @route   POST /api/sessions
 * @access  Private
 */
const createSession = async (req, res, next) => {
  try {
    const { exchangeRequestId, title, topic, scheduledDate, durationMinutes, meetingLink, notes } =
      req.body;

    const exchange = await ExchangeRequest.findById(exchangeRequestId);
    if (!exchange) {
      return res.status(404).json({ success: false, message: 'Exchange request not found.' });
    }

    const userId = req.user._id.toString();
    const isParticipant =
      exchange.sender.toString() === userId || exchange.receiver.toString() === userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this exchange.',
      });
    }

    if (exchange.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Learning sessions can only be scheduled for accepted exchanges.',
      });
    }

    const session = await LearningSession.create({
      exchangeRequest: exchange._id,
      participants: [exchange.sender, exchange.receiver],
      createdBy: req.user._id,
      title: title.trim(),
      topic: topic ? topic.trim() : '',
      scheduledDate: new Date(scheduledDate),
      durationMinutes: durationMinutes ? Number(durationMinutes) : 60,
      meetingLink: meetingLink ? meetingLink.trim() : '',
      notes: notes ? notes.trim() : '',
    });

    const populated = await LearningSession.findById(session._id).populate(SESSION_POPULATE);

    res.status(201).json({
      success: true,
      message: 'Learning session scheduled successfully.',
      session: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    List learning sessions for the logged-in user
 * @route   GET /api/sessions
 * @access  Private
 */
const getSessions = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { participants: req.user._id };
    if (status && ['scheduled', 'completed', 'cancelled'].includes(status)) {
      query.status = status;
    }

    const sessions = await LearningSession.find(query)
      .populate(SESSION_POPULATE)
      .sort({ scheduledDate: 1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update session details or status (participants only)
 * @route   PATCH /api/sessions/:id
 * @access  Private
 */
const updateSession = async (req, res, next) => {
  try {
    const session = await LearningSession.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Learning session not found.' });
    }

    const userId = req.user._id.toString();
    if (!session.participants.some((p) => p.toString() === userId)) {
      return res.status(403).json({
        success: false,
        message: 'Only session participants can update this session.',
      });
    }

    const { title, topic, scheduledDate, durationMinutes, meetingLink, notes, status } = req.body;
    if (title !== undefined) session.title = title.trim();
    if (topic !== undefined) session.topic = topic.trim();
    if (scheduledDate !== undefined) session.scheduledDate = new Date(scheduledDate);
    if (durationMinutes !== undefined) session.durationMinutes = Number(durationMinutes);
    if (meetingLink !== undefined) session.meetingLink = meetingLink.trim();
    if (notes !== undefined) session.notes = notes.trim();
    if (status && ['scheduled', 'completed', 'cancelled'].includes(status)) {
      session.status = status;
    }

    await session.save();
    const populated = await LearningSession.findById(session._id).populate(SESSION_POPULATE);

    res.status(200).json({
      success: true,
      message: 'Learning session updated.',
      session: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a learning session (participants only)
 * @route   DELETE /api/sessions/:id
 * @access  Private
 */
const deleteSession = async (req, res, next) => {
  try {
    const session = await LearningSession.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Learning session not found.' });
    }

    const userId = req.user._id.toString();
    if (!session.participants.some((p) => p.toString() === userId)) {
      return res.status(403).json({
        success: false,
        message: 'Only session participants can delete this session.',
      });
    }

    await session.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Learning session deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSession,
  getSessions,
  updateSession,
  deleteSession,
};
