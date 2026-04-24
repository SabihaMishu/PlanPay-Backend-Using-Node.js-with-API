const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { errorHandler } = require('./src/middleware/errorMiddleware');

// Load env vars
dotenv.config();

const app = express();

// Routes - Stripe Webhook MUST be before express.json()
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }), require('./src/routes/paymentWebhookRoutes'));
const eventRoutes = require('./routes/eventRoutes');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/users', require('./src/routes/userRoutes'));
app.use('/api/events', require('./src/routes/eventRoutes'));
app.use('/api/payments', require('./src/routes/paymentRoutes'));
app.use('/api/notifications', require('./src/routes/notificationRoutes'));
app.use('/api/events', eventRoutes);

// Basic route for testing
app.get('/', (req, res) => {
  res.send('PlanPay API is running');
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
