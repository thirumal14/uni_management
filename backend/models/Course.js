const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    program: { 
      type: String, 
      required: true, 
      enum: ['Software Engineering', 'Business Management', 'Data Science', 'Cyber Security'], 
      default: 'Software Engineering' 
    },
    semester: { 
      type: Number, 
      required: true, 
      min: 1, 
      max: 6, 
      default: 1 
    },
    lecturer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    capacityLimit: { type: Number, default: 40 },
    prerequisites: [{ type: String }],
    materials: [
      {
        title: { type: String },
        url: { type: String },
      },
    ],
  },
  { timestamps: true }
);

// Indexes
courseSchema.index({ program: 1, semester: 1 });
courseSchema.index({ lecturer: 1 });
courseSchema.index({ students: 1 });

module.exports = mongoose.model('Course', courseSchema);
