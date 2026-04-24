const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');


const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name']
  },
  phone: {
    type: String,
    required: [true, 'Please add a phone number']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  password: {
    type: String,
    required: function() { return !this.googleId && this.isVerified; }, // Only required if NOT a Google user and is verified
    minlength: 6,
    select: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  otp: String,
  otpExpire: Date,
  resetPasswordOTP: String,
  resetPasswordOTPExpire: Date,
  googleId: String,
  profilePic: {
    type: String,
    default: ''
  },
}, {
  timestamps: true
});


// ✅ CORRECT password hash middleware (FIXED)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 10);
});


// ✅ match password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};


// 🔐 Generate Generic OTP
userSchema.methods.generateOTP = function () {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  this.otp = crypto
    .createHash('sha256')
    .update(otp)
    .digest('hex');

  this.otpExpire = Date.now() + 2 * 60 * 1000; // 2 minutes

  return otp;
};


// 🔐 Generate Reset OTP
userSchema.methods.getResetPasswordOTP = function () {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  this.resetPasswordOTP = crypto
    .createHash('sha256')
    .update(otp)
    .digest('hex');

  this.resetPasswordOTPExpire = Date.now() + 2 * 60 * 1000; // 2 minutes

  return otp;
};

module.exports = mongoose.model('User', userSchema);