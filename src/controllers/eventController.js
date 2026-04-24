const Event = require('../models/Event');
const Notification = require('../models/Notification');
const Payment = require('../models/Payment');

// @desc    Create an event
// @route   POST /api/events
// @access  Private
const createEvent = async (req, res, next) => {
  try {
    const { title, description, totalBudget, splitType, participants } = req.body;

    // Define participants array based on the requested users
    // participants is expected to be an array of user IDs
    let eventParticipants = [];

    if (participants && participants.length > 0) {
      const numParticipants = participants.length + 1; // +1 for the creator
      const expectedContribution = splitType === 'equal' ? totalBudget / numParticipants : 0;
      
      // Add creator
      eventParticipants.push({
        user: req.user._id,
        expectedContribution: expectedContribution,
      });

      // Add others
      participants.forEach((userId) => {
        eventParticipants.push({
          user: userId,
          expectedContribution: expectedContribution,
        });
      });
    } else {
      eventParticipants.push({
        user: req.user._id,
        expectedContribution: totalBudget,
      });
    }

    const event = await Event.create({
      title,
      description,
      totalBudget,
      splitType,
      createdBy: req.user._id,
      participants: eventParticipants
    });

    // Create notifications for invited users
    if (participants && participants.length > 0) {
      const notifications = participants.map((userId) => ({
        userId,
        type: 'invite',
        message: `You have been invited to ${title} event by ${req.user.name}.`,
        relatedEventId: event._id
      }));

      await Notification.insertMany(notifications);
    }

    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all events for logged in user
// @route   GET /api/events
// @access  Private
const getEvents = async (req, res, next) => {
  try {
    const status = req.query.status; // Optional query param to filter by status
    let query = { 'participants.user': req.user._id };
    
    if (status) query.status = status;

    const events = await Event.find(query).populate('createdBy', 'name email profilePic');
    res.json(events);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Private
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name email profilePic')
      .populate('participants.user', 'name email profilePic');

    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }

    // Check if user is participant
    const isParticipant = event.participants.some(
      (p) => p.user._id.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      res.status(403);
      return next(new Error('Not authorized to view this event'));
    }

    res.json(event);
  } catch (error) {
    next(error);
  }
};

// @desc    Add participant to event
// @route   PATCH /api/events/:id/add-participant
// @access  Private
const addParticipant = async (req, res, next) => {
  try {
    const { userId, expectedContribution } = req.body;

    const event = await Event.findById(req.params.id);

    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }

    // Check if event is active
    if (event.status !== 'active') {
      res.status(400);
      return next(new Error('Cannot add participants to completed event'));
    }

    // Check if user is creator
    if (event.createdBy.toString() !== req.user._id.toString()) {
      res.status(403);
      return next(new Error('Only creator can add participants'));
    }

    // Check if user is already a participant
    const exists = event.participants.find((p) => p.user.toString() === userId);
    if (exists) {
      res.status(400);
      return next(new Error('User is already a participant'));
    }

    // Optional: Recalculate if splitType is equal
    let contribution = expectedContribution;
    if (event.splitType === 'equal') {
      const numParticipants = event.participants.length + 1;
      contribution = event.totalBudget / numParticipants;
      
      // Update all existing participants' expected contribution
      event.participants.forEach((p) => {
        p.expectedContribution = contribution;
      });
    }

    event.participants.push({
      user: userId,
      expectedContribution: contribution
    });

    await event.save();

    // Create notification
    await Notification.create({
      userId,
      type: 'invite',
      message: `You have been added to ${event.title} event by ${req.user.name}.`,
      relatedEventId: event._id
    });

    res.json(event);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  addParticipant
};
