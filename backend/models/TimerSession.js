const mongoose = require('mongoose');

const timerSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  timerType: {
    type: String,
    enum: ['pomodoro', 'custom', 'focus', 'break'],
    default: 'custom'
  },
  duration: {
    type: Number, // in seconds
    required: true
  },
  completed: {
    type: Boolean,
    default: true
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  tags: [{
    type: String
  }],
  notes: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model('TimerSession', timerSessionSchema);