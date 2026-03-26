const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');
const asyncHandler = require('express-async-handler');
const { protect, authorize } = require('../middleware/authMiddleware');

// @desc    Create a submission
// @route   POST /api/submissions
// @access  Private/Student
router.post('/', protect, authorize('student'), asyncHandler(async (req, res) => {
  const { assignment, course, fileUrl } = req.body;
  
  const submission = await Submission.create({
    assignment,
    student: req.user._id,
    course,
    fileUrl
  });
  
  res.status(201).json(submission);
}));

// @desc    Get student's own submissions
// @route   GET /api/submissions/my
// @access  Private/Student
router.get('/my', protect, authorize('student'), asyncHandler(async (req, res) => {
  const submissions = await Submission.find({ student: req.user._id }).populate('assignment');
  res.json(submissions);
}));

// @desc    Get all submissions for a course (for lecturers/admin)
// @route   GET /api/submissions/course/:courseId
// @access  Private/Lecturer/Admin
router.get('/course/:courseId', protect, authorize('admin', 'lecturer'), asyncHandler(async (req, res) => {
  const submissions = await Submission.find({ course: req.params.courseId })
    .populate('student', 'name email')
    .populate('assignment', 'title');
  res.json(submissions);
}));

// @desc    Grade a submission
// @route   PUT /api/submissions/:id/grade
// @access  Private/Lecturer/Admin
router.put('/:id/grade', protect, authorize('admin', 'lecturer'), asyncHandler(async (req, res) => {
  const { grade, feedback, markedFileUrl } = req.body;
  const submission = await Submission.findById(req.params.id);
  
  if (submission) {
    submission.grade = grade || submission.grade;
    submission.feedback = feedback || submission.feedback;
    submission.markedFileUrl = markedFileUrl || submission.markedFileUrl;
    
    const updatedSubmission = await submission.save();
    res.json(updatedSubmission);
  } else {
    res.status(404);
    throw new Error('Submission not found');
  }
}));

module.exports = router;
