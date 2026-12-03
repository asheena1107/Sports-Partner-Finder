const express = require('express');
const Match = require('../models/Match');
const JoinRequest = require('../models/JoinRequest');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// GET /api/matches?sport=  – open matches created by other people
router.get('/', async (req, res, next) => {
  try {
    const filter = { creator: { $ne: req.userId }, status: 'open', date: { $gte: startOfToday() } };
    if (req.query.sport) filter.sport = req.query.sport;

    const matches = await Match.find(filter).sort({ date: 1 }).populate('creator', 'name');
    const myRequests = await JoinRequest.find({
      requester: req.userId,
      match: { $in: matches.map((m) => m._id) },
    });
    const statusByMatch = Object.fromEntries(myRequests.map((r) => [r.match.toString(), r.status]));

    res.json(matches.map((m) => ({ ...m.toJSON(), requestStatus: statusByMatch[m._id.toString()] || null })));
  } catch (err) {
    next(err);
  }
});

// GET /api/matches/mine  – matches I created and matches I joined
router.get('/mine', async (req, res, next) => {
  try {
    const created = await Match.find({ creator: req.userId })
      .sort({ date: 1 })
      .populate('participants', 'name');
    const joined = await Match.find({ participants: req.userId, creator: { $ne: req.userId } })
      .sort({ date: 1 })
      .populate('creator', 'name');
    res.json({ created, joined });
  } catch (err) {
    next(err);
  }
});

// POST /api/matches
router.post('/', async (req, res, next) => {
  try {
    const { title, sport, date, time, location, playersNeeded, description } = req.body;
    if (!title || !sport || !date || !time || !location || !playersNeeded) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }
    const match = await Match.create({
      creator: req.userId,
      title,
      sport,
      date,
      time,
      location,
      playersNeeded,
      description,
    });
    res.status(201).json(match);
  } catch (err) {
    next(err);
  }
});

// POST /api/matches/:id/join  – send a join request
router.post('/:id/join', async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Match not found' });
    if (match.creator.toString() === req.userId) {
      return res.status(400).json({ message: 'You created this match' });
    }
    if (match.participants.some((p) => p.toString() === req.userId)) {
      return res.status(400).json({ message: 'You are already in this match' });
    }
    if (match.status === 'full') return res.status(400).json({ message: 'This match is full' });

    const existing = await JoinRequest.findOne({ match: match._id, requester: req.userId });
    if (existing) return res.status(400).json({ message: 'You already sent a request for this match' });

    const request = await JoinRequest.create({
      match: match._id,
      requester: req.userId,
      owner: match.creator,
      message: req.body.message,
    });
    res.status(201).json(request);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/matches/:id  – creator only
router.delete('/:id', async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Match not found' });
    if (match.creator.toString() !== req.userId) {
      return res.status(403).json({ message: 'Only the creator can delete this match' });
    }
    await JoinRequest.deleteMany({ match: match._id });
    await match.deleteOne();
    res.json({ message: 'Match deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
