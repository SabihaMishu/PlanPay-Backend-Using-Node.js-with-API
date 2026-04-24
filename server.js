require("dotenv").config();
const express = require('express');
const connectDB = require('./src/config/db');
const path = require('path');
const notificationRoutes = require('./src/routes/notificationRoutes');

const eventRoutes = require('./src/routes/eventRoutes');

const session = require('express-session');
const passport = require('passport');

// Passport config
require('./src/config/passport')(passport);


const app = express();

// Body parser
app.use((req, res, next) => {
  if (req.originalUrl === '/api/payments/webhook') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

// Session middleware
app.use(
  session({
    secret: process.env.JWT_SECRET || 'secret',
    resave: false,
    saveUninitialized: false,
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());



// static folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// routes
const userRoutes = require('./src/routes/userRoutes');
const authRoutes = require('./src/routes/authRoutes');
const paymentRoutes = require('./src/routes/paymentRoutes');
const webhookRoutes = require('./src/routes/paymentWebhookRoutes');

app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);

app.use('/api/payments', paymentRoutes);
app.use('/api/payments/webhook', webhookRoutes);
app.use('/api/notifications', notificationRoutes);

// DB connect + server start
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to database', err);
  });