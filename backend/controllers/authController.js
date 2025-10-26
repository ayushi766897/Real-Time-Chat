const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register new user
// @route   POST /api/auth/signup
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, phoneNumber, password } = req.body;

  // Check if user exists by email or phone number
  const userExists = await User.findOne({
    $or: [
      { email },
      { phoneNumber }
    ]
  });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email or phone number');
  }

  // Create user
  const user = await User.create({
    name,
    email,
    phoneNumber,
    password,
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      avatar: user.avatar,
      isOnline: user.isOnline,
      lastSeen: user.lastSeen,
      role: user.role,
      status: user.status,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, phoneNumber, password } = req.body;

  // Find user by email or phone number
  const user = await User.findOne({
    $or: [
      { email },
      { phoneNumber }
    ]
  }).select('+password');

  if (user && (await user.matchPassword(password))) {
    // Update online status and last seen
    user.isOnline = true;
    user.lastSeen = Date.now();
    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      avatar: user.avatar,
      isOnline: user.isOnline,
      lastSeen: user.lastSeen,
      role: user.role,
      status: user.status,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email/phone number or password');
  }
});

module.exports = {
  registerUser,
  loginUser,
};