const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema({
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      default: null
    },
    roomName: {
      type: String,
      default: null
    },
    issue: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'in progress', 'resolved'],
      default: 'pending'
    }
  }, { timestamps: true });
  
  module.exports = mongoose.model('Maintenance', maintenanceSchema);
  