const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Enrollment = require('../models/Enrollment');

const getAssignmentsByCourse = async (req, res, next) => {
  try {
    const assignments = await Assignment.find({ courseId: req.params.courseId })
      .populate('submissions.studentId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ assignments });
  } catch (err) {
    next(err);
  }
};

const createAssignment = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Khong tim thay khoa hoc' });
    if (req.user.role !== 'admin' && String(course.teacherId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Ban khong co quyen tao bai tap cho khoa hoc nay' });
    }
    const { title, description, dueDate } = req.body;
    if (!title || !description || !dueDate) {
      return res.status(400).json({ message: 'Vui long nhap tieu de, mo ta va han nop' });
    }
    const assignment = await Assignment.create({
      courseId: course._id,
      teacherId: req.user._id,
      title,
      description,
      dueDate,
    });
    res.status(201).json({ assignment });
  } catch (err) {
    next(err);
  }
};

const submitAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Khong tim thay bai tap' });

    const enrolled = await Enrollment.findOne({
      studentId: req.user._id,
      courseId: assignment.courseId,
    });
    if (!enrolled) {
      return res.status(403).json({ message: 'Ban can ghi danh khoa hoc truoc khi nop bai' });
    }

    const contentText = req.body.contentText || '';
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : '';
    if (!contentText && !fileUrl) {
      return res.status(400).json({ message: 'Vui long nhap noi dung bai lam hoac dinh kem file' });
    }

    const existingSub = assignment.submissions.find(
      (s) => String(s.studentId) === String(req.user._id)
    );
    if (existingSub) {
      existingSub.contentText = contentText;
      if (fileUrl) existingSub.fileUrl = fileUrl;
      existingSub.submittedAt = new Date();
    } else {
      assignment.submissions.push({
        studentId: req.user._id,
        contentText,
        fileUrl,
      });
    }

    await assignment.save();
    res.json({ assignment });
  } catch (err) {
    next(err);
  }
};

const gradeSubmission = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Khong tim thay bai tap' });

    const course = await Course.findById(assignment.courseId);
    if (req.user.role !== 'admin' && String(course.teacherId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Ban khong co quyen cham bai tap nay' });
    }

    const sub = assignment.submissions.id(req.params.submissionId);
    if (!sub) return res.status(404).json({ message: 'Khong tim thay bai nop' });

    const numGrade = Number(req.body.grade);
    if (Number.isNaN(numGrade) || numGrade < 0 || numGrade > 10) {
      return res.status(400).json({ message: 'Diem phai nam trong khoang tu 0 den 10' });
    }

    sub.grade = numGrade;
    sub.feedback = req.body.feedback || '';
    await assignment.save();
    res.json({ assignment });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAssignmentsByCourse,
  createAssignment,
  submitAssignment,
  gradeSubmission,
};
