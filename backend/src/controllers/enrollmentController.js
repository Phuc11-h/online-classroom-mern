const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ studentId: req.user._id })
      .populate({
        path: 'courseId',
        populate: { path: 'teacherId', select: 'name email' },
      })
      .sort({ enrolledAt: -1 });
    res.json({ enrollments });
  } catch (err) {
    next(err);
  }
};

const enrollCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course || !course.isOpen) {
      return res.status(404).json({ message: 'Khoa hoc khong ton tai hoac da dong' });
    }
    const existing = await Enrollment.findOne({
      studentId: req.user._id,
      courseId: course._id,
    });
    if (existing) {
      return res.status(400).json({ message: 'Ban da ghi danh khoa hoc nay roi' });
    }
    const enrollment = await Enrollment.create({
      studentId: req.user._id,
      courseId: course._id,
    });
    res.status(201).json({ enrollment });
  } catch (err) {
    next(err);
  }
};

const updateProgress = async (req, res, next) => {
  try {
    const { materialId } = req.body;
    const enrollment = await Enrollment.findOne({
      studentId: req.user._id,
      courseId: req.params.courseId,
    });
    if (!enrollment) {
      return res.status(404).json({ message: 'Ban chua ghi danh khoa hoc nay' });
    }
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: 'Khong tim thay khoa hoc' });
    }

    if (materialId && !enrollment.completedMaterials.some((id) => String(id) === String(materialId))) {
      enrollment.completedMaterials.push(materialId);
    }

    const total = course.materials.length;
    const completed = enrollment.completedMaterials.filter((id) =>
      course.materials.some((m) => String(m._id) === String(id))
    ).length;
    enrollment.progress = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 100;

    await enrollment.save();
    res.json({ enrollment });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyEnrollments, enrollCourse, updateProgress };
