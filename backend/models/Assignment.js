const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  deadline: { type: Date, required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  targetedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], 
  assignmentFileUrl: { type: String }, // For the Word file
  points: { type: Number, default: 100 }
}, { timestamps: true });

// Performance Indexes
assignmentSchema.index({ course: 1, deadline: 1 });
assignmentSchema.index({ targetedStudents: 1 });


module.exports = mongoose.model('Assignment', assignmentSchema);
