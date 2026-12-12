const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    contentText: { type: String, trim: true, default: '' },
    fileUrl: { type: String, trim: true, default: '' },
    grade: { type: Number, min: 0, max: 10, default: null },
    feedback: { type: String, trim: true, default: '' },
    submittedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const assignmentSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    dueDate: { type: Date, required: true },
    submissions: [submissionSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assignment', assignmentSchema);
