const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const Classroom = require('./models/Classroom');
const Assignment = require('./models/Assignment');
const dotenv = require('dotenv');

dotenv.config();

const seedSystem = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB for seeding...');

    // CLEAN START: Drop collections to ensure hashing runs on a fresh create
    console.log('Cleaning up existing data...');
    await User.deleteMany({});
    await Course.deleteMany({});
    await Classroom.deleteMany({});
    await Assignment.deleteMany({});

    // Users (Using .create() ensures pre-save hook runs perfectly)
    const admin = await User.create({ 
       name: 'System Admin', 
       email: 'admin@unimanage.edu',
       username: 'admin', 
       password: 'admin', 
       role: 'admin' 
    });

    const student = await User.create({ 
       name: 'Test Student', 
       email: 'student@test.com',
       username: 'student', 
       password: 'password', 
       role: 'student', 
       studentId: 'ESU0001' 
    });

    const lecturer = await User.create({ 
       name: 'Test Lecturer', 
       email: 'lecturer@test.com',
       username: 'lecturer', 
       password: 'password', 
       role: 'lecturer' 
    });

    // Course
    const course = await Course.create({ 
        courseId: 'CS101',
        title: 'Intro to Computer Science', 
        description: 'Fundamentals of computing', 
        program: 'Software Engineering', 
        semester: 1, 
        lecturer: lecturer._id, 
        capacityLimit: 30,
        students: [student._id] 
    });

    // Classroom
    await Classroom.create({ 
        name: 'SE 2026 Batch A',
        program: 'Software Engineering', 
        semester: 1, 
        courses: [course._id], 
        students: [student._id] 
    });

    // Assignment 
    await Assignment.create({
         title: 'Project Proposal: Distributed Systems',
         description: 'Submit your project proposal for the distributed systems course.',
         deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
         course: course._id,
         points: 100,
         targetedStudents: [student._id]
    });

    console.log('✅ System fully reset and seeded with correctly hashed passwords');
    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedSystem();
