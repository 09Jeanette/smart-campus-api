const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  type: {
    type: String,
    enum: ['lecture-hall', 'lab', 'meeting-room'],
    default: 'lecture-hall'
  },
  building: {
    type: String,
    required: true
  },
  availability: [{
    startTime: {
      type: Date,
      required: true
    },
    endTime: {
      type: Date,
      required: true
    },
    isBooked: {
      type: Boolean,
      default: false
    },
    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  imageUrl: {
    type: String,
    default: ''
  },
  equipment: {
    type: [String],
    default: []
  }
}, { timestamps: true });

// Index for faster availability queries
RoomSchema.index({ 'availability.startTime': 1, 'availability.endTime': 1 });

module.exports = mongoose.model('Room', RoomSchema);