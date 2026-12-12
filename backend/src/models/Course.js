const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['pdf', 'video', 'reading'], default: 'reading' },
    url: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, default: 'General' },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isOpen: { type: Boolean, default: true },
    materials: [materialSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
