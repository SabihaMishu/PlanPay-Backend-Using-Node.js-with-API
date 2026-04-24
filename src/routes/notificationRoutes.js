const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markAsRead
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');


// ✅ TEST route (temporary)
router.post('/test', protect, async (req, res) => {
  try {
    const notification = await require('../models/Notification').create({
      userId: req.user._id,
      type: 'invite',
      message: 'Test notification'
    });

    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.route('/')
  .get(protect, getNotifications);

router.route('/:id/read')
  .patch(protect, markAsRead);

module.exports = router;
