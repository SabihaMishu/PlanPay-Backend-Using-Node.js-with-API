const Notification = require('../models/Notification');




// @desc    Get all notifications for logged in user
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res, next) => {
  try {
    console.log("Logged in user:", req.user._id); // ✅ correct place

    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('relatedEventId', 'title');

    res.json(notifications);
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res, next) => {
  try {
    console.log("Logged in user:", req.user._id); // ✅ correct place

    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      res.status(404);
      return next(new Error('Notification not found'));
    }

    // Ensure user owns notification
    if (notification.userId.toString() !== req.user._id.toString()) {
      res.status(403);
      return next(new Error('Not authorized'));
    }

    notification.read = true;
    await notification.save();

    res.json(notification);
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getNotifications,
  markAsRead
};
