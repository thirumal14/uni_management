const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const asyncHandler = require('express-async-handler');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @desc    Get all assignments
 * @route   GET /api/assignments
 * @access  Private
 * Optimization: Added .lean() and focused queries to improve retrieval speed.
 */
router.get('/', protect, asyncHandler(async (req, res) => {
  let query = {};
  
  if (req.user.role === 'student') {
    const Course = require('../models/Course');
    // Speed: Use lean() and only select needed fields
    const enrolledCourses = await Course.find({ students: req.user._id }).select('_id').lean();
    const courseIds = enrolledCourses.map(c => c._id);
    
    query = {
      $or: [
        { course: { $in: courseIds } },
        { targetedStudents: req.user._id }
      ]
    };
  } else if (req.user.role === 'lecturer') {
    const Course = require('../models/Course');
    const lecturerCourses = await Course.find({ lecturer: req.user._id }).select('_id').lean();
    const courseIds = lecturerCourses.map(c => c._id);
    query = { course: { $in: courseIds } };
  }

  // Speed: Add .lean() to bypass Mongoose heavy model creation
  const assignments = await Assignment.find(query)
    .populate('course', 'title courseId program semester')
    .lean();
    
  res.json(assignments);
}));

// @desc    Create an assignment
// @route   POST /api/assignments
// @access  Lecturer/Admin
router.post('/', protect, authorize('admin', 'lecturer'), asyncHandler(async (req, res) => {
  const { title, description, deadline, course, points, targetedStudents, assignmentFileUrl } = req.body;
  const assignment = await Assignment.create({
    title,
    description,
    deadline,
    course,
    points,
    targetedStudents: targetedStudents || [],
    assignmentFileUrl
  });
  res.status(201).json(assignment);
}));

module.exports = router;
