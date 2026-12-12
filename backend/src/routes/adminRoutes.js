const express = require('express');
const router = express.Router();
const {
  getCategories,
  addCategory,
  deleteCategory,
  getAllUsers,
  toggleUserStatus,
} = require('../controllers/adminController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.get('/categories', getCategories);
router.post('/categories', protect, authorize('admin'), addCategory);
router.delete('/categories/:name', protect, authorize('admin'), deleteCategory);
router.get('/users', protect, authorize('admin'), getAllUsers);
router.patch('/users/:id/status', protect, authorize('admin'), toggleUserStatus);

module.exports = router;
