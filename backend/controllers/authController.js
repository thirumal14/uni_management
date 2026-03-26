const User = require('../models/User');
const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  try {
    const { name, email, password, role, nic, dob, contact, courseId } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    let studentId = null;
    if (role === 'student' || !role) {
      const lastStudent = await User.findOne({ role: 'student' }).sort({ createdAt: -1 });
      let nextNum = 1;
      if (lastStudent && lastStudent.studentId) {
        const match = lastStudent.studentId.match(/\d+/);
        if (match) nextNum = parseInt(match[0]) + 1;
      }
      studentId = `ESU${nextNum.toString().padStart(4, '0')}`;
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
      studentId,
      nic,
      dob,
      contact
    });

    if (user) {
      // If student selected a course, enroll them immediately
      if (courseId && user.role === 'student' && courseId.length === 24) {
          try {
            const Course = require('../models/Course');
            await Course.findByIdAndUpdate(courseId, { $addToSet: { students: user._id } });
          } catch (err) {
            console.error('Auto-enrollment failed', err);
          }
      }

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data provided' });
    }
  } catch (error) {
    console.error('Registration Exception:', error);
    res.status(500).json({ 
      message: error.code === 11000 ? 'Conflict: ID or Email already exists' : error.message 
    });
  }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  console.log(`[AUTH] Incoming Login: ${email}`);

  // Find user by either email or username
  const user = await User.findOne({
    $or: [{ email: email }, { username: email }],
  });

  if (!user) {
    console.warn(`[AUTH] Access Denied: User account for ${email} does not exist.`);
    res.status(401);
    throw new Error('Invalid email or password');
  }

  console.log(`[AUTH] Identity Confirmed for: ${user.email} (Role: ${user.role})`);
  const isMatch = await user.matchPassword(password);
  
  if (isMatch) {
    console.log(`[AUTH] Success: Granting access to ${user.email}`);
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    console.error(`[AUTH] Failure: Incorrect password for ${user.email}`);
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

module.exports = { registerUser, loginUser, getUserProfile };
