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
  currentOccupancy: {
    type: Number,
    default: 0
  },
  type: {
    type: String,
    enum: ['lecture-hall', 'lab', 'meeting-room', 'study-room'],
    default: 'lecture-hall'
  },
  building: {
    type: String,
    required: true
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  availableFrom: {
    type: Date,
    default: null
  },
  availableUntil: {
    type: Date,
    default: null
  },
  imageUrl: {
    type: String,
    default: ''
  },
  equipment: {
    type: [String],
    default: []
  }
}, { timestamps: true });

module.exports = mongoose.model('Room', RoomSchema);