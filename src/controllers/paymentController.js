const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const Event = require('../models/Event');
const Notification = require('../models/Notification');

// @desc    Create Stripe Payment Intent
// @route   POST /api/payments/create-intent
// @access  Private
const createPaymentIntent = async (req, res, next) => {
  try {
    const { eventId, amount } = req.body;

    const event = await Event.findById(eventId);

    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }

    // Check if user is participant
    const participant = event.participants.find(
      (p) => p.user.toString() === req.user._id.toString()
    );

    if (!participant && event.createdBy.toString() !== req.user._id.toString()) {
      res.status(403);
      return next(new Error('Not authorized for this event'));
    }

    // Create a Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe expects amount in cents
      currency: 'usd',
      metadata: {
        eventId: eventId.toString(),
        userId: req.user._id.toString()
      }
    });

    // Create pending payment record
    await Payment.create({
      eventId,
      userId: req.user._id,
      amount,
      status: 'pending',
      stripePaymentIntentId: paymentIntent.id
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stripe Webhook
// @route   POST /api/payments/webhook
// @access  Public
const stripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    
    // Find the pending payment
    const payment = await Payment.findOne({ stripePaymentIntentId: paymentIntent.id });

    if (payment) {
      payment.status = 'paid';
      payment.paidAt = Date.now();
      await payment.save();

      // Update event participant paidAmount and status
      const relatedEvent = await Event.findById(payment.eventId);
      if (relatedEvent) {
        const participant = relatedEvent.participants.find(
          (p) => p.user.toString() === payment.userId.toString()
        );
        
        if (participant) {
          participant.paidAmount += payment.amount;
          if (participant.paidAmount >= participant.expectedContribution) {
            participant.status = 'paid';
          } else {
            participant.status = 'partial';
          }
        }
        await relatedEvent.save();

        // Trigger Notification to creator
        await Notification.create({
          userId: relatedEvent.createdBy,
          type: 'payment',
          message: `A payment of $${payment.amount} was received for ${relatedEvent.title}.`,
          relatedEventId: relatedEvent._id
        });
      }
    }
  }

  // Return a 200 res to acknowledge receipt
  res.send();
};

// @desc    Get payments for an event
// @route   GET /api/payments/:eventId
// @access  Private
const getEventPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ eventId: req.params.eventId })
      .populate('userId', 'name email profilePic');
    res.json(payments);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPaymentIntent,
  stripeWebhook,
  getEventPayments
};
