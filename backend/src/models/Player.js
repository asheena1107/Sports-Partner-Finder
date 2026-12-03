const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema(
  {
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    age: { type: Number, min: 5, max: 90 },
    sport: { type: String, required: true },
    skillLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    city: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    availability: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Player', playerSchema);
