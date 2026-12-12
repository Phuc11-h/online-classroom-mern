const express = require('express');
const router = express.Router();
const {
  getAssignmentsByCourse,
  createAssignment,
  submitAssignment,
  gradeSubmission,
} = require('../controllers/assignmentController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.get('/course/:courseId', getAssignmentsByCourse);
router.post('/course/:courseId', protect, authorize('teacher', 'admin'), createAssignment);
router.post('/:id/submit', protect, authorize('student'), upload.single('file'), submitAssignment);
router.patch('/:id/submissions/:submissionId/grade', protect, authorize('teacher', 'admin'), gradeSubmission);

module.exports = router;
