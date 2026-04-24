const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const passport = require('passport');
const generateToken = require('../utils/generateToken');
const {
  registerOTP,
  verifyRegistrationOTP,
  setPassword,
  loginUser,
  forgotPassword,
  verifyForgotOTP,
  resetPassword,
} = require('../controllers/authController');

// Standard Auth & Registration with OTP
router.post('/register-otp', registerOTP);
router.post('/verify-registration-otp', verifyRegistrationOTP);
router.post('/set-password', setPassword);
router.post('/login', loginUser);

// OTP Forgot Password Auth
router.post('/forgot-password', forgotPassword);
router.post('/verify-forgot-otp', verifyForgotOTP);
router.post('/reset-password', resetPassword);

// Google OAuth
// @route   GET /api/auth/google
// @desc    Auth with Google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// @route   GET /api/auth/google/callback
// @desc    Google auth callback
router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/',
    session: false,
  }),
  (req, res) => {
    const token = generateToken(req.user._id);

    res.status(200).json({
      success: true,
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        profilePic: req.user.profilePic,
      },
      token,
    });
  }
);

module.exports = router;
