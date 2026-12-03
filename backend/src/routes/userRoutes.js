const express = require('express');
const auth = require('../middleware/auth');
const Match = require('../models/Match');
const Player = require('../models/Player');
const JoinRequest = require('../models/JoinRequest');

const router = express.Router();

// GET /api/users/stats  – numbers shown on the dashboard
router.get('/stats', auth, async (req, res, next) => {
  try {
    const [matchesCreated, matchesJoined, playersAdded, pendingRequests] = await Promise.all([
      Match.countDocuments({ creator: req.userId }),
      Match.countDocuments({ participants: req.userId }),
      Player.countDocuments({ addedBy: req.userId }),
      JoinRequest.countDocuments({ owner: req.userId, status: 'pending' }),
    ]);
    res.json({ matchesCreated, matchesJoined, playersAdded, pendingRequests });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
