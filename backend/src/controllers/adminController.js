const User = require('../models/User');

let categories = ['Web Development', 'Database & Backend', 'Networking & Cloud', 'General'];

const getCategories = (req, res) => {
  res.json({ categories });
};

const addCategory = (req, res) => {
  const name = (req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Ten danh muc khong duoc de trong' });
  if (!categories.includes(name)) categories.push(name);
  res.status(201).json({ categories });
};

const deleteCategory = (req, res) => {
  const name = decodeURIComponent(req.params.name || '');
  categories = categories.filter((c) => c !== name);
  res.json({ categories });
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Khong tim thay nguoi dung' });
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: 'Khong the tu khoa tai khoan cua chinh minh' });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({
      message: user.isActive ? 'Da mo khoa tai khoan' : 'Da khoa tai khoan',
      user,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCategories,
  addCategory,
  deleteCategory,
  getAllUsers,
  toggleUserStatus,
};
