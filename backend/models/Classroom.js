const mongoose = require('mongoose');

const classroomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    program: { 
      type: String, 
      required: true, 
      enum: ['Software Engineering', 'Business Management', 'Data Science', 'Cyber Security']
    },
    semester: { 
      type: Number, 
      required: true, 
      min: 1, 
      max: 6 
    },
    courses: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Course' 
    }],
    students: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User' 
    }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Classroom', classroomSchema);
