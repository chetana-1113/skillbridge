const ExchangeRequest = require('../models/ExchangeRequest');
const Skill = require('../models/Skill');
const User = require('../models/User');
const Review = require('../models/Review');

const POPULATE_FIELDS = [
  { path: 'sender', select: 'name email location avatar experienceLevel averageRating reviewCount' },
  { path: 'receiver', select: 'name email location avatar experienceLevel averageRating reviewCount' },
  { path: 'offeredSkill', select: 'name category proficiency type' },
  { path: 'requestedSkill', select: 'name category proficiency type' },
];

/**
 * @desc    Send a new skill exchange request
 * @route   POST /api/requests
 * @access  Private
 */
const createRequest = async (req, res, next) => {
  try {
    const { receiverId, offeredSkillId, requestedSkillId, message } = req.body;

    if (receiverId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send an exchange request to yourself.',
      });
    }

    const [receiver, offeredSkill, requestedSkill] = await Promise.all([
      User.findById(receiverId),
      Skill.findById(offeredSkillId),
      Skill.findById(requestedSkillId),
    ]);

    if (!receiver || !receiver.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Recipient user not found or is inactive.',
      });
    }

    if (!offeredSkill || offeredSkill.user.toString() !== req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Offered skill must be one of your own teaching skills.',
      });
    }

    if (offeredSkill.type !== 'teach') {
      return res.status(400).json({
        success: false,
        message: 'Offered skill must have type "teach".',
      });
    }

    if (!requestedSkill || requestedSkill.user.toString() !== receiverId) {
      return res.status(400).json({
        success: false,
        message: 'Requested skill must belong to the recipient.',
      });
    }

    if (requestedSkill.type !== 'teach') {
      return res.status(400).json({
        success: false,
        message: 'Requested skill must be a skill the recipient can teach.',
      });
    }

    // Prevent duplicate pending or accepted requests between the same pair & skills
    const duplicate = await ExchangeRequest.findOne({
      sender: req.user._id,
      receiver: receiverId,
      offeredSkill: offeredSkillId,
      requestedSkill: requestedSkillId,
      status: { $in: ['pending', 'accepted'] },
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'A similar active exchange request already exists.',
      });
    }

    const request = await ExchangeRequest.create({
      sender: req.user._id,
      receiver: receiverId,
      offeredSkill: offeredSkillId,
      requestedSkill: requestedSkillId,
      message: message ? message.trim() : '',
    });

    const populated = await ExchangeRequest.findById(request._id).populate(POPULATE_FIELDS);

    res.status(201).json({
      success: true,
      message: 'Exchange request sent successfully.',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get exchange requests sent by the logged-in user
 * @route   GET /api/requests/sent
 * @access  Private
 */
const getSentRequests = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { sender: req.user._id };
    if (status && ['pending', 'accepted', 'rejected', 'cancelled'].includes(status)) {
      query.status = status;
    }

    const requests = await ExchangeRequest.find(query)
      .populate(POPULATE_FIELDS)
      .sort({ createdAt: -1 });

    // Annotate which completed requests the current user has already reviewed
    const myReviews = await Review.find({ reviewer: req.user._id }).select('exchangeRequest');
    const reviewedIds = new Set(myReviews.map((r) => r.exchangeRequest.toString()));

    const data = requests.map((r) => ({
      ...r.toJSON(),
      hasReviewed: reviewedIds.has(r._id.toString()),
    }));

    res.status(200).json({
      success: true,
      count: data.length,
      requests: data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get exchange requests received by the logged-in user
 * @route   GET /api/requests/received
 * @access  Private
 */
const getReceivedRequests = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { receiver: req.user._id };
    if (status && ['pending', 'accepted', 'rejected', 'cancelled'].includes(status)) {
      query.status = status;
    }

    const requests = await ExchangeRequest.find(query)
      .populate(POPULATE_FIELDS)
      .sort({ createdAt: -1 });

    const myReviews = await Review.find({ reviewer: req.user._id }).select('exchangeRequest');
    const reviewedIds = new Set(myReviews.map((r) => r.exchangeRequest.toString()));

    const data = requests.map((r) => ({
      ...r.toJSON(),
      hasReviewed: reviewedIds.has(r._id.toString()),
    }));

    res.status(200).json({
      success: true,
      count: data.length,
      requests: data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get complete request history for the logged-in user (both sent & received)
 * @route   GET /api/requests/history
 * @access  Private
 */
const getRequestHistory = async (req, res, next) => {
  try {
    const requests = await ExchangeRequest.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate(POPULATE_FIELDS)
      .sort({ updatedAt: -1 });

    const myReviews = await Review.find({ reviewer: req.user._id }).select('exchangeRequest');
    const reviewedIds = new Set(myReviews.map((r) => r.exchangeRequest.toString()));

    const data = requests.map((r) => ({
      ...r.toJSON(),
      direction: r.sender._id.toString() === req.user._id.toString() ? 'sent' : 'received',
      hasReviewed: reviewedIds.has(r._id.toString()),
    }));

    res.status(200).json({
      success: true,
      count: data.length,
      requests: data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Accept a pending exchange request (receiver only)
 * @route   PATCH /api/requests/:id/accept
 * @access  Private
 */
const acceptRequest = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Exchange request not found.' });
    }

    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the recipient can accept this request.',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot accept a request with status "${request.status}".`,
      });
    }

    request.status = 'accepted';
    request.respondedAt = new Date();
    await request.save();

    const populated = await ExchangeRequest.findById(request._id).populate(POPULATE_FIELDS);
    res.status(200).json({
      success: true,
      message: 'Exchange request accepted! You can now schedule a learning session.',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject a pending exchange request (receiver only)
 * @route   PATCH /api/requests/:id/reject
 * @access  Private
 */
const rejectRequest = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Exchange request not found.' });
    }

    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the recipient can reject this request.',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject a request with status "${request.status}".`,
      });
    }

    request.status = 'rejected';
    request.respondedAt = new Date();
    await request.save();

    const populated = await ExchangeRequest.findById(request._id).populate(POPULATE_FIELDS);
    res.status(200).json({
      success: true,
      message: 'Exchange request rejected.',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel a pending exchange request (sender only)
 * @route   PATCH /api/requests/:id/cancel
 * @access  Private
 */
const cancelRequest = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Exchange request not found.' });
    }

    if (request.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the sender can cancel this request.',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a request with status "${request.status}".`,
      });
    }

    request.status = 'cancelled';
    request.respondedAt = new Date();
    await request.save();

    const populated = await ExchangeRequest.findById(request._id).populate(POPULATE_FIELDS);
    res.status(200).json({
      success: true,
      message: 'Exchange request cancelled.',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark an accepted exchange request as completed so participants can leave reviews
 * @route   PATCH /api/requests/:id/complete
 * @access  Private
 */
const completeRequest = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Exchange request not found.' });
    }

    const userId = req.user._id.toString();
    const isParticipant =
      request.sender.toString() === userId || request.receiver.toString() === userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Only exchange participants can mark this exchange complete.',
      });
    }

    if (request.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only accepted exchanges can be marked as completed.',
      });
    }

    request.isCompleted = true;
    request.completedAt = new Date();
    await request.save();

    const populated = await ExchangeRequest.findById(request._id).populate(POPULATE_FIELDS);
    res.status(200).json({
      success: true,
      message: 'Exchange marked as completed! You can now leave a review.',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getSentRequests,
  getReceivedRequests,
  getRequestHistory,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  completeRequest,
};
