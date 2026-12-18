const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { failure } = require('../utils/response');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return failure(res, '未提供认证令牌', 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);

    if (!user) {
      return failure(res, '用户不存在', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    failure(res, '认证失败', 401);
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return failure(res, '需要管理员权限', 403);
  }
  next();
};

const studentMiddleware = (req, res, next) => {
  if (req.user.role !== 'student') {
    return failure(res, '需要学生权限', 403);
  }
  next();
};

module.exports = {
  authMiddleware,
  adminMiddleware,
  studentMiddleware
};
