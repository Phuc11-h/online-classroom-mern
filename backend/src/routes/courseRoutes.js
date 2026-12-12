const express = require('express');
const router = express.Router();
const {
  getCourses,
  getMyTeachingCourses,
  getCourseDetail,
  createCourse,
  updateCourse,
  deleteCourse,
  addMaterial,
  getCourseStudents,
} = require('../controllers/courseController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.get('/', getCourses);
router.get('/my-teaching', protect, authorize('teacher', 'admin'), getMyTeachingCourses);
router.get('/:id', getCourseDetail);
router.post('/', protect, authorize('teacher', 'admin'), createCourse);
router.put('/:id', protect, authorize('teacher', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteCourse);
router.post('/:id/materials', protect, authorize('teacher', 'admin'), upload.single('file'), addMaterial);
router.get('/:id/students', protect, authorize('teacher', 'admin'), getCourseStudents);

module.exports = router;
