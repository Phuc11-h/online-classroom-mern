const express = require('express');
const router = express.Router();
const { getMyEnrollments, enrollCourse, updateProgress } = require('../controllers/enrollmentController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.get('/my-courses', protect, authorize('student'), getMyEnrollments);
router.post('/:courseId', protect, authorize('student'), enrollCourse);
router.patch('/:courseId/progress', protect, authorize('student'), updateProgress);

module.exports = router;
