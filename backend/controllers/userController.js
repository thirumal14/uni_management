const User = require('../models/User');
const asyncHandler = require('express-async-handler');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const pageSize = 100; // API stability: prevent massive payloads
  const page = Number(req.query.pageNumber) || 1;
  
  const count = await User.countDocuments({});
  const users = await User.find({})
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(pageSize)
    .skip(pageSize * (page - 1))
    .lean();
    
  res.json({
      success: true,
      data: users,
      page,
      pages: Math.ceil(count / pageSize),
      total: count
  });
});

// @desc    Register a new user (by Admin)
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, courseId } = req.body;
  const userExists = await User.findOne({ email }).lean();

  if (userExists) {
    res.status(400);
    throw new Error('Email already exists');
  }

  let studentId = undefined;
  if (role === 'student') {
    const lastStudent = await User.findOne({ role: 'student' })
      .sort({ createdAt: -1 })
      .select('studentId')
      .lean();
      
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
    role,
    studentId
  });

  if (user) {
    if (courseId && user.role === 'student') {
        const Course = require('../models/Course');
        await Course.findByIdAndUpdate(courseId, { $addToSet: { students: user._id } });
    }

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      studentId: user.studentId
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Update user
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.role = req.body.role || user.role;

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Delete user
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (user) {
    await User.deleteOne({ _id: req.params.id });
    res.json({ message: 'User removed' });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

module.exports = {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
};
