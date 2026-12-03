const express = require('express');
const Player = require('../models/Player');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/players?sport=&city=   – all players, optional filters
router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.sport) filter.sport = req.query.sport;
    if (req.query.city) {
      const safe = req.query.city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.city = new RegExp(safe, 'i');
    }

    const players = await Player.find(filter).sort({ createdAt: -1 }).populate('addedBy', 'name');
    res.json(players);
  } catch (err) {
    next(err);
  }
});

// POST /api/players
router.post('/', async (req, res, next) => {
  try {
    const { name, age, sport, skillLevel, city, phone, availability } = req.body;
    if (!name || !sport || !city) {
      return res.status(400).json({ message: 'Name, sport and city are required' });
    }
    const player = await Player.create({
      addedBy: req.userId,
      name,
      age: age || undefined,
      sport,
      skillLevel,
      city,
      phone,
      availability,
    });
    res.status(201).json(player);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/players/:id  – only the person who added it
router.delete('/:id', async (req, res, next) => {
  try {
    const player = await Player.findById(req.params.id);
    if (!player) return res.status(404).json({ message: 'Player not found' });
    if (player.addedBy.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only remove players you added' });
    }
    await player.deleteOne();
    res.json({ message: 'Player removed' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
