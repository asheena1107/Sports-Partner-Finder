const express = require('express');
const JoinRequest = require('../models/JoinRequest');
const Match = require('../models/Match');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/requests/received  – people asking to join my matches
router.get('/received', async (req, res, next) => {
  try {
    const requests = await JoinRequest.find({ owner: req.userId })
      .sort({ createdAt: -1 })
      .populate('requester', 'name email')
      .populate('match', 'title sport date time location');
    res.json(requests);
  } catch (err) {
    next(err);
  }
});

// GET /api/requests/sent  – requests I sent to other matches
router.get('/sent', async (req, res, next) => {
  try {
    const requests = await JoinRequest.find({ requester: req.userId })
      .sort({ createdAt: -1 })
      .populate('match', 'title sport date time location');
    res.json(requests);
  } catch (err) {
    next(err);
  }
});

// PUT /api/requests/:id  – owner accepts or rejects
router.put('/:id', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or rejected' });
    }
    const request = await JoinRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Only the match creator can respond' });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'This request was already answered' });
    }

    if (status === 'accepted') {
      const match = await Match.findById(request.match);
      if (!match) return res.status(404).json({ message: 'Match no longer exists' });
      if (match.participants.length >= match.playersNeeded) {
        return res.status(400).json({ message: 'This match is already full' });
      }
      match.participants.push(request.requester);
      if (match.participants.length >= match.playersNeeded) match.status = 'full';
      await match.save();
    }

    request.status = status;
    await request.save();
    res.json(request);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/requests/:id  – requester cancels a pending request
router.delete('/:id', async (req, res, next) => {
  try {
    const request = await JoinRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.requester.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not allowed' });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending requests can be cancelled' });
    }
    await request.deleteOne();
    res.json({ message: 'Request cancelled' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
