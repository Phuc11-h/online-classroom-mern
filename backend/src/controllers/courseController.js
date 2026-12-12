const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');

const getCourses = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = { isOpen: true };
    if (category && category !== 'All') filter.category = category;
    if (search && search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }
    const courses = await Course.find(filter)
      .populate('teacherId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ courses });
  } catch (err) {
    next(err);
  }
};

const getMyTeachingCourses = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { teacherId: req.user._id };
    const courses = await Course.find(filter)
      .populate('teacherId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ courses });
  } catch (err) {
    next(err);
  }
};

const getCourseDetail = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate('teacherId', 'name email');
    if (!course) return res.status(404).json({ message: 'Khong tim thay khoa hoc' });
    const assignments = await Assignment.find({ courseId: course._id })
      .populate('submissions.studentId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ course, assignments });
  } catch (err) {
    next(err);
  }
};

const createCourse = async (req, res, next) => {
  try {
    const { title, description, category } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Vui long nhap ten va mo ta khoa hoc' });
    }
    const course = await Course.create({
      title,
      description,
      category: category || 'General',
      teacherId: req.user._id,
    });
    res.status(201).json({ course });
  } catch (err) {
    next(err);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Khong tim thay khoa hoc' });
    if (req.user.role !== 'admin' && String(course.teacherId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Ban khong co quyen sua khoa hoc nay' });
    }
    const { title, description, category, isOpen } = req.body;
    if (title !== undefined) course.title = title;
    if (description !== undefined) course.description = description;
    if (category !== undefined) course.category = category;
    if (isOpen !== undefined) course.isOpen = isOpen;
    await course.save();
    res.json({ course });
  } catch (err) {
    next(err);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Khong tim thay khoa hoc' });
    if (req.user.role !== 'admin' && String(course.teacherId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Ban khong co quyen xoa khoa hoc nay' });
    }
    await Enrollment.deleteMany({ courseId: course._id });
    await Assignment.deleteMany({ courseId: course._id });
    await course.deleteOne();
    res.json({ message: 'Da xoa khoa hoc' });
  } catch (err) {
    next(err);
  }
};

const addMaterial = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Khong tim thay khoa hoc' });
    if (req.user.role !== 'admin' && String(course.teacherId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Ban khong co quyen them tai lieu' });
    }
    const { title, type, url } = req.body;
    const finalUrl = req.file ? `/uploads/${req.file.filename}` : url;
    if (!title || !finalUrl) {
      return res.status(400).json({ message: 'Vui long nhap tieu de va chon file hoac link tai lieu' });
    }
    course.materials.push({ title, type: type || 'reading', url: finalUrl });
    await course.save();
    res.status(201).json({ course });
  } catch (err) {
    next(err);
  }
};

const getCourseStudents = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Khong tim thay khoa hoc' });
    if (req.user.role !== 'admin' && String(course.teacherId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Ban khong co quyen xem danh sach sinh vien' });
    }
    const enrollments = await Enrollment.find({ courseId: course._id })
      .populate('studentId', 'name email')
      .sort({ enrolledAt: -1 });
    res.json({ enrollments });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCourses,
  getMyTeachingCourses,
  getCourseDetail,
  createCourse,
  updateCourse,
  deleteCourse,
  addMaterial,
  getCourseStudents,
};
