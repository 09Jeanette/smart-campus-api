
const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    required: true
  },
  startTime: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/ 
  },
  endTime: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
    validate: {
      validator: function(value) {
        const start = new Date(`1970-01-01T${this.startTime}:00`);
        const end = new Date(`1970-01-01T${value}:00`);
        const duration = (end - start) / (1000 * 60 * 60); // in hours
        return duration > 0 && duration <= 3; // Max 3 hours
      },
      message: 'Session must be between 0-3 hours and end time must be after start time'
    }
  },
  room: {
    type: String,
    required: true,
    trim: true
  }
});

const timetableSchema = new mongoose.Schema({
  module: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module',
    required: true
  },
  sessions: [sessionSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Validate at least 2 days per week
timetableSchema.pre('save', function(next) {
  if (this.sessions.length < 2) {
    throw new Error('Each module must have at least 2 sessions per week');
  }
  
  // Check for unique days
  const days = new Set(this.sessions.map(s => s.day));
  if (days.size < 2) {
    throw new Error('Sessions must be on at least 2 different days');
  }
  
  next();
});

module.exports = mongoose.model('Timetable', timetableSchema);