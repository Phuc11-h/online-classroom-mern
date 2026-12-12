const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Chua dang nhap hoac thieu token' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'Tai khoan khong ton tai' });
    if (!user.isActive) return res.status(403).json({ message: 'Tai khoan da bi khoa' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token khong hop le hoac da het han' });
  }
};

module.exports = { protect };
