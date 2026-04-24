const express = require('express');
const router = express.Router();
const {
  createEvent,
  getEvents,
  getEventById,
  addParticipant
} = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, createEvent)
  .get(protect, getEvents);

router.route('/:id')
  .get(protect, getEventById);

router.route('/:id/add-participant')
  .patch(protect, addParticipant);

module.exports = router;
