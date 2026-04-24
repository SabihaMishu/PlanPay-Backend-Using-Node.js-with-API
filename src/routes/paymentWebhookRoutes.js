const express = require('express');
const router = express.Router();
const { stripeWebhook } = require('../controllers/paymentController');

// This route uses the body parser raw directly in app.js, so here we just define the method
router.post('/', stripeWebhook);

module.exports = router;
