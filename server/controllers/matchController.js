const User = require('../models/User');
const Skill = require('../models/Skill');
const ExchangeRequest = require('../models/ExchangeRequest');
const { computeMatches } = require('../services/matchingService');

/**
 * @desc    Get personalized mutual and partial skill matches with compatibility scores
 * @route   GET /api/matches
 * @access  Private
 */
const getMatches = async (req, res, next) => {
  try {
    const { type, category, search, minScore } = req.query;

    const [currentUserSkills, candidateUsers, existingRequests] = await Promise.all([
      Skill.find({ user: req.user._id }),
      User.find({ isActive: true, _id: { $ne: req.user._id } }).select('-password'),
      ExchangeRequest.find({
        $or: [{ sender: req.user._id }, { receiver: req.user._id }],
        status: { $in: ['pending', 'accepted'] },
      }).select('sender receiver offeredSkill requestedSkill status'),
    ]);

    const candidateIds = candidateUsers.map((u) => u._id);
    const candidateSkills = await Skill.find({ user: { $in: candidateIds } });

    const matches = computeMatches({
      currentUser: req.user,
      currentUserSkills,
      candidateUsers,
      candidateSkills,
      filters: { type, category, search, minScore },
    });

    // Annotate each match if an active request already exists with that peer
    const requestByPeer = new Map();
    for (const r of existingRequests) {
      const peerId =
        r.sender.toString() === req.user._id.toString()
          ? r.receiver.toString()
          : r.sender.toString();
      if (!requestByPeer.has(peerId) || r.status === 'accepted') {
        requestByPeer.set(peerId, {
          requestId: r._id,
          status: r.status,
          direction: r.sender.toString() === req.user._id.toString() ? 'sent' : 'received',
        });
      }
    }

    const enrichedMatches = matches.map((match) => ({
      ...match,
      existingRequest: requestByPeer.get(match.user._id.toString()) || null,
    }));

    const mutualCount = enrichedMatches.filter((m) => m.matchType === 'mutual').length;
    const partialCount = enrichedMatches.filter((m) => m.matchType === 'partial').length;

    res.status(200).json({
      success: true,
      count: enrichedMatches.length,
      summary: {
        mutualCount,
        partialCount,
        myTeachCount: currentUserSkills.filter((s) => s.type === 'teach').length,
        myLearnCount: currentUserSkills.filter((s) => s.type === 'learn').length,
      },
      matches: enrichedMatches,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMatches };
