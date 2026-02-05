const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Referring to the user who will receive the notification
    required: true
  },
  content: {
    type: String, // Notification content (e.g., appointment accepted/declined)
    required: true
  },
  read: {
    type: Boolean,
    default: false // Marks if the notification has been read
  },
  module: {
    type: String, // Name of the module the notification relates to, or null for general notifications
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Notification', notificationSchema);
