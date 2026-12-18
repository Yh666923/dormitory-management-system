const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authMiddleware, studentMiddleware } = require('../middleware/auth');
const { validateBody, validateIdParam, validatePagination } = require('../middleware/validate');

router.get('/profile', authMiddleware, studentMiddleware, studentController.getStudentProfile);
router.put('/profile', authMiddleware, studentMiddleware, validateBody({
  name: { type: 'string', minLength: 1, maxLength: 50 },
  gender: { enum: ['male', 'female'] },
  phone: { type: 'string', maxLength: 20 },
  email: { type: 'string', maxLength: 100, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, patternMessage: '邮箱格式不正确' },
  college: { type: 'string', maxLength: 50 },
  major: { type: 'string', maxLength: 50 },
  class_name: { type: 'string', maxLength: 30 },
  id_card: { type: 'string', maxLength: 18 }
}), studentController.updateStudentProfile);

router.get('/logistics-services', authMiddleware, studentMiddleware, studentController.getLogisticsServices);
router.get('/life-services', authMiddleware, studentMiddleware, studentController.getLifeServices);

router.post('/service-requests', authMiddleware, studentMiddleware, validateBody({
  service_type: { required: true, enum: ['logistics', 'life'] },
  service_id: { required: true, type: 'number', integer: true, min: 1 },
  title: { required: true, type: 'string', minLength: 1, maxLength: 200 },
  description: { type: 'string', maxLength: 2000 },
  priority: { enum: ['low', 'medium', 'high'] }
}), studentController.createServiceRequest);
router.get('/service-requests', authMiddleware, studentMiddleware, validatePagination, studentController.getMyServiceRequests);
router.put('/service-requests/:id/cancel', authMiddleware, studentMiddleware, validateIdParam, studentController.cancelServiceRequest);

module.exports = router;