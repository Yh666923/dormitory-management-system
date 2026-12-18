const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile, changePassword } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { loginLimiter } = require('../middleware/loginLimiter');

router.post('/register', validateBody({
  username: { required: true, type: 'string', minLength: 3, maxLength: 30, pattern: /^[A-Za-z0-9_]+$/, patternMessage: '用户名只能包含字母、数字或下划线' },
  password: { required: true, type: 'string', minLength: 6, maxLength: 100, pattern: /^(?=.*[A-Za-z])(?=.*\d).{6,100}$/, patternMessage: '密码必须包含字母和数字' },
  name: { required: true, type: 'string', minLength: 1, maxLength: 50 },
  phone: { type: 'string', maxLength: 20 },
  email: { type: 'string', maxLength: 100, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, patternMessage: '邮箱格式不正确' },
  role: { enum: ['student'] }
}), register);
router.post('/login', loginLimiter, validateBody({
  username: { required: true, type: 'string', maxLength: 30 },
  password: { required: true, type: 'string', maxLength: 100 }
}), login);
router.get('/profile', authMiddleware, getProfile);
router.put('/password', authMiddleware, validateBody({
  old_password: { required: true, type: 'string', maxLength: 100 },
  new_password: { required: true, type: 'string', minLength: 6, maxLength: 100, pattern: /^(?=.*[A-Za-z])(?=.*\d).{6,100}$/, patternMessage: '密码必须包含字母和数字' }
}), changePassword);
router.put('/profile', authMiddleware, validateBody({
  name: { type: 'string', minLength: 1, maxLength: 50 },
  phone: { type: 'string', maxLength: 20 },
  email: { type: 'string', maxLength: 100, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, patternMessage: '邮箱格式不正确' },
  avatar: { type: 'string', maxLength: 255 }
}), updateProfile);

module.exports = router;