const jwt = require('jsonwebtoken');
const { User, Student } = require('../models');
const { hashPassword, comparePassword } = require('../utils/password');
const { success, failure } = require('../utils/response');
const { clearLoginAttempts } = require('../middleware/loginLimiter');

const register = async (req, res) => {
  try {
    const { username, password, name, phone, email, role } = req.body;

    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return failure(res, '用户名已存在', 409);
    }

    const hashedPassword = await hashPassword(password);
    const user = await User.create({
      username,
      password: hashedPassword,
      name,
      phone,
      email,
      role: 'student'
    });

    if (role === 'student') {
      const studentNumber = req.body.student_number || username;
      await Student.create({
        user_id: user.id,
        student_number: studentNumber,
        name,
        gender: req.body.gender || 'male',
        phone,
        email
      });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    success(res, {
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role
      }
    }, '注册成功', 201);
  } catch (error) {
    failure(res, '注册失败', 500);
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { username } });
    if (!user) {
      return failure(res, '用户名或密码错误', 401);
    }

    const isValidPassword = await comparePassword(password, user.password);
    if (!isValidPassword) {
      return failure(res, '用户名或密码错误', 401);
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    clearLoginAttempts(req);

    success(res, {
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        phone: user.phone,
        email: user.email,
        avatar: user.avatar
      }
    }, '登录成功');
  } catch (error) {
    failure(res, '登录失败', 500);
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (user.role === 'student') {
      const student = await Student.findOne({ where: { user_id: user.id } });
      return success(res, { ...user.toJSON(), studentInfo: student }, '获取用户信息成功');
    }
    success(res, user, '获取用户信息成功');
  } catch (error) {
    failure(res, '获取用户信息失败', 500);
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, email, avatar } = req.body;
    const user = await User.findByPk(req.user.id);

    await user.update({ name, phone, email, avatar });

    if (req.user.role === 'student') {
      const student = await Student.findOne({ where: { user_id: user.id } });
      await student.update({ name, phone, email });
    }

    success(res, null, '更新成功');
  } catch (error) {
    failure(res, '更新失败', 500);
  }
};

const changePassword = async (req, res) => {
  try {
    const { old_password, new_password } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return failure(res, '用户不存在', 404);
    }

    const valid = await comparePassword(old_password, user.password);
    if (!valid) {
      return failure(res, '原密码错误', 400);
    }
    if (old_password === new_password) {
      return failure(res, '新密码不能与原密码相同', 400);
    }

    await user.update({ password: await hashPassword(new_password) });
    success(res, null, '密码修改成功');
  } catch (error) {
    failure(res, '密码修改失败', 500);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
};
