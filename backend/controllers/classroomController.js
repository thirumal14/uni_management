const Classroom = require('../models/Classroom');
const Course = require('../models/Course');
const asyncHandler = require('express-async-handler');

// @desc    Get all classrooms
// @route   GET /api/classrooms
// @access  Private/Admin/Lecturer
const getClassrooms = asyncHandler(async (req, res) => {
  let query = {};

  if (req.user.role === 'lecturer') {
    // Find courses assigned to this lecturer
    const lecturerCourses = await Course.find({ lecturer: req.user._id }).select('_id').lean();
    const courseIds = lecturerCourses.map(c => c._id);
    
    // Find classrooms that contain any of these courses
    query = { courses: { $in: courseIds } };
  }

  const classrooms = await Classroom.find(query)
    .populate({
        path: 'courses',
        select: 'title courseId program semester lecturer',
        populate: { path: 'lecturer', select: 'name email role' }
    })
    .populate('students', 'name email studentId role')
    .lean();
  res.json(classrooms);
});

// @desc    Create classroom
const createClassroom = asyncHandler(async (req, res) => {
  const { name, program, semester, courses, students } = req.body;

  const classroom = new Classroom({
    name,
    program,
    semester,
    courses,
    students,
  });

  const createdClassroom = await classroom.save();
  
  // Also enroll students into courses
  if (students?.length > 0 && courses?.length > 0) {
      await Course.updateMany(
         { _id: { $in: courses } },
         { $addToSet: { students: { $each: students } } }
      );
  }

  res.status(201).json(createdClassroom);
});

// @desc    Update classroom
const updateClassroom = asyncHandler(async (req, res) => {
  const { name, program, semester, courses, students } = req.body;
  const classroom = await Classroom.findById(req.params.id);

  if (classroom) {
    classroom.name = name || classroom.name;
    classroom.program = program || classroom.program;
    classroom.semester = semester || classroom.semester;
    classroom.courses = courses || classroom.courses;
    classroom.students = students || classroom.students;

    const updatedClassroom = await classroom.save();
    
    // Enroll newly added students into existing/new courses
    if (students?.length > 0 && courses?.length > 0) {
        await Course.updateMany(
           { _id: { $in: courses } },
           { $addToSet: { students: { $each: students } } }
        );
    }
    
    res.json(updatedClassroom);
  } else {
    res.status(404);
    throw new Error('Classroom not found');
  }
});

const deleteClassroom = asyncHandler(async (req, res) => {
  const classroom = await Classroom.findById(req.params.id);
  if (classroom) {
    await Classroom.deleteOne({ _id: req.params.id });
    res.json({ message: 'Classroom removed' });
  } else {
    res.status(404);
    throw new Error('Classroom not found');
  }
});

module.exports = {
  getClassrooms,
  createClassroom,
  updateClassroom,
  deleteClassroom,
};
