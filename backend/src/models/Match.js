const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    sport: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    location: { type: String, required: true, trim: true },
    playersNeeded: { type: Number, required: true, min: 1 },
    description: { type: String, trim: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: { type: String, enum: ['open', 'full'], default: 'open' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

matchSchema.virtual('spotsLeft').get(function () {
  return Math.max(this.playersNeeded - this.participants.length, 0);
});

module.exports = mongoose.model('Match', matchSchema);
