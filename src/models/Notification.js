const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['invite', 'payment', 'event'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  read: {
    type: Boolean,
    default: false
  },
  relatedEventId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Event'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Notification', notificationSchema);
