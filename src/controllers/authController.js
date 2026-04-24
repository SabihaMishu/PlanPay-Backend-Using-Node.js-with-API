const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

// @desc    Register Step 1: Send OTP
// @route   POST /api/auth/register-otp
// @access  Public
const registerOTP = async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email || !phone) {
      res.status(400);
      return next(new Error('Please provide name, email and phone number'));
    }

    let user = await User.findOne({ email });

    if (user && user.isVerified) {
      res.status(400);
      return next(new Error('User already exists and is verified'));
    }

    if (!user) {
      user = await User.create({ name, email, phone });
    } else {
      user.name = name;
      user.phone = phone;
    }

    const otp = user.generateOTP();
    await user.save({ validateBeforeSave: false });

    // Send OTP via email
    const message = `Your registration OTP is: ${otp}. It is valid for 2 minutes.`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Registration OTP',
        message,
      });

      res.status(200).json({ success: true, message: 'OTP sent to email' });
    } catch (err) {
      user.otp = undefined;
      user.otpExpire = undefined;
      await user.save({ validateBeforeSave: false });
      res.status(500);
      return next(new Error('Email could not be sent.'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Registration OTP
// @route   POST /api/auth/verify-registration-otp
// @access  Public
const verifyRegistrationOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400);
      return next(new Error('Please provide email and OTP'));
    }

    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    const user = await User.findOne({
      email,
      otp: hashedOTP,
      otpExpire: { $gt: Date.now() },
    });

    if (!user) {
      res.status(400);
      return next(new Error('Invalid or expired OTP'));
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully. You can now set your password.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Set Password after OTP verification
// @route   POST /api/auth/set-password
// @access  Public
const setPassword = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      return next(new Error('Please provide email and password'));
    }

    const user = await User.findOne({ email });

    if (!user || !user.isVerified) {
      res.status(400);
      return next(new Error('User not found or not verified. Please verify OTP first.'));
    }

    user.password = password;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password set successfully. Registration complete.',
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    if (!user.isVerified) {
      res.status(401);
      return next(new Error('Please verify your email before logging in.'));
    }

    if (!user.password && user.googleId) {
      res.status(400);
      return next(new Error('This account uses Google login'));
    }

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profilePic: user.profilePic,
        token: generateToken(user._id),
      });
    } else {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot Password - Check email and send OTP
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    
    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    if (!user.password && user.googleId) {
      res.status(400);
      return next(new Error('This account uses Google login. No password to reset.'));
    }

    const otp = user.getResetPasswordOTP();
    await user.save({ validateBeforeSave: false });

    // Send OTP via email
    const message = `Your password reset OTP is: ${otp}. It is valid for 2 minutes.`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset OTP',
        message,
      });

      res.status(200).json({ success: true, message: 'OTP sent to email' });
    } catch (err) {
      user.resetPasswordOTP = undefined;
      user.resetPasswordOTPExpire = undefined;
      await user.save({ validateBeforeSave: false });
      res.status(500);
      return next(new Error('Email could not be sent.'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Forgot Password OTP
// @route   POST /api/auth/verify-forgot-otp
// @access  Public
const verifyForgotOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400);
      return next(new Error('Please provide email and OTP'));
    }

    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    const user = await User.findOne({
      email,
      resetPasswordOTP: hashedOTP,
      resetPasswordOTPExpire: { $gt: Date.now() },
    });

    if (!user) {
      res.status(400);
      return next(new Error('Invalid or expired OTP'));
    }

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully. You can now reset your password.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   PUT /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, password } = req.body;

    if (!email || !otp || !password) {
      res.status(400);
      return next(new Error('Please provide email, otp, and new password'));
    }

    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    const user = await User.findOne({
      email,
      resetPasswordOTP: hashedOTP,
      resetPasswordOTPExpire: { $gt: Date.now() },
    });

    if (!user) {
      res.status(400);
      return next(new Error('Invalid or expired OTP'));
    }

    user.password = password;
    user.resetPasswordOTP = undefined;
    user.resetPasswordOTPExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful',
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerOTP,
  verifyRegistrationOTP,
  setPassword,
  loginUser,
  forgotPassword,
  verifyForgotOTP,
  resetPassword,
};