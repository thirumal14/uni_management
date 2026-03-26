const Course = require('../models/Course');
const asyncHandler = require('express-async-handler');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
// Speed: Added .lean() and focused selection
const getCourses = asyncHandler(async (req, res) => {
  let query = {};
  
  if (req.user.role === 'student') {
    query = { students: req.user._id };
  } else if (req.user.role === 'lecturer') {
    query = { lecturer: req.user._id };
  }

  const courses = await Course.find(query)
    .populate('lecturer', 'name email')
    .populate('students', 'name email role')
    .select('-__v')
    .lean();
  res.json(courses);
});

// @desc    Get course by ID
const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate('lecturer', 'name email')
    .lean();

  if (course) {
    res.json(course);
  } else {
    res.status(404);
    throw new Error('Course not found');
  }
});

// @desc    Create course
const createCourse = asyncHandler(async (req, res) => {
  const {
    courseId,
    title,
    description,
    lecturer,
    capacityLimit,
    prerequisites,
    program,
    semester,
  } = req.body;

  const course = await Course.create({
    courseId,
    title,
    description,
    lecturer,
    capacityLimit,
    prerequisites,
    program,
    semester,
  });

  res.status(201).json(course);
});

// @desc    Update course
const updateCourse = asyncHandler(async (req, res) => {
  const { title, description, capacityLimit, prerequisites } = req.body;
  const course = await Course.findById(req.params.id);

  if (course) {
    if (
      req.user.role === 'admin' ||
      course.lecturer.toString() === req.user._id.toString()
    ) {
      course.title = title || course.title;
      course.description = description || course.description;
      course.capacityLimit = capacityLimit || course.capacityLimit;
      course.prerequisites = prerequisites || course.prerequisites;
      course.program = req.body.program || course.program;
      course.semester = req.body.semester || course.semester;
      
      if (req.body.students) {
          course.students = req.body.students;
      }

      const updatedCourse = await course.save();
      res.json(updatedCourse);
    } else {
      res.status(403);
      throw new Error('Not authorized');
    }
  } else {
    res.status(404);
    throw new Error('Course not found');
  }
});

const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (course) {
    await Course.deleteOne({ _id: req.params.id });
    res.json({ message: 'Course removed' });
  } else {
    res.status(404);
    throw new Error('Course not found');
  }
});

const enrollCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (course) {
    if (course.students.includes(req.user._id)) {
      res.status(400);
      throw new Error('Already enrolled');
    }
    if (course.students.length >= course.capacityLimit) {
      res.status(400);
      throw new Error('Full capacity');
    }
    course.students.push(req.user._id);
    await course.save();
    res.status(200).json({ message: 'Success' });
  } else {
    res.status(404);
    throw new Error('Not found');
  }
});

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollCourse,
};
