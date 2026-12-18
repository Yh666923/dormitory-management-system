const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { validateBody, validateIdParam, validatePagination } = require('../middleware/validate');

router.get('/statistics', authMiddleware, adminMiddleware, adminController.getStatistics);

router.get('/buildings', authMiddleware, adminMiddleware, adminController.getAllBuildings);
router.post('/buildings', authMiddleware, adminMiddleware, validateBody({
  name: { required: true, type: 'string', minLength: 1, maxLength: 50 },
  code: { required: true, type: 'string', minLength: 1, maxLength: 20 },
  floors: { required: true, type: 'number', integer: true, min: 1 },
  rooms_per_floor: { required: true, type: 'number', integer: true, min: 1 },
  total_rooms: { required: true, type: 'number', integer: true, min: 1 },
  phone: { type: 'string', maxLength: 20 },
  address: { type: 'string', maxLength: 200 },
  status: { enum: ['active', 'maintenance', 'inactive'] }
}), adminController.createBuilding);
router.put('/buildings/:id', authMiddleware, adminMiddleware, validateIdParam, validateBody({
  name: { type: 'string', minLength: 1, maxLength: 50 },
  code: { type: 'string', minLength: 1, maxLength: 20 },
  floors: { type: 'number', integer: true, min: 1 },
  rooms_per_floor: { type: 'number', integer: true, min: 1 },
  total_rooms: { type: 'number', integer: true, min: 1 },
  phone: { type: 'string', maxLength: 20 },
  address: { type: 'string', maxLength: 200 },
  status: { enum: ['active', 'maintenance', 'inactive'] }
}), adminController.updateBuilding);
router.delete('/buildings/:id', authMiddleware, adminMiddleware, validateIdParam, adminController.deleteBuilding);

router.get('/dormitories', authMiddleware, adminMiddleware, adminController.getAllDormitories);
router.post('/dormitories', authMiddleware, adminMiddleware, validateBody({
  building_id: { required: true, type: 'number', integer: true, min: 1 },
  room_number: { required: true, type: 'string', minLength: 1, maxLength: 20 },
  floor: { required: true, type: 'number', integer: true, min: 1 },
  capacity: { required: true, type: 'number', integer: true, min: 1, max: 20 },
  occupied: { type: 'number', integer: true, min: 0 },
  type: { required: true, enum: ['male', 'female'] },
  status: { enum: ['available', 'full', 'maintenance'] },
  facilities: { type: 'string', maxLength: 1000 }
}), adminController.createDormitory);
router.put('/dormitories/:id', authMiddleware, adminMiddleware, validateIdParam, validateBody({
  building_id: { type: 'number', integer: true, min: 1 },
  room_number: { type: 'string', minLength: 1, maxLength: 20 },
  floor: { type: 'number', integer: true, min: 1 },
  capacity: { type: 'number', integer: true, min: 1, max: 20 },
  occupied: { type: 'number', integer: true, min: 0 },
  type: { enum: ['male', 'female'] },
  status: { enum: ['available', 'full', 'maintenance'] },
  facilities: { type: 'string', maxLength: 1000 }
}), adminController.updateDormitory);
router.delete('/dormitories/:id', authMiddleware, adminMiddleware, validateIdParam, adminController.deleteDormitory);

router.get('/students', authMiddleware, adminMiddleware, validatePagination, adminController.getAllStudents);
router.post('/students', authMiddleware, adminMiddleware, validateBody({
  username: { required: true, type: 'string', minLength: 3, maxLength: 30, pattern: /^[A-Za-z0-9_]+$/, patternMessage: '用户名只能包含字母、数字或下划线' },
  password: { type: 'string', minLength: 6, maxLength: 100, pattern: /^(?=.*[A-Za-z])(?=.*\d).{6,100}$/, patternMessage: '密码必须包含字母和数字' },
  student_number: { required: true, type: 'string', minLength: 1, maxLength: 20 },
  name: { required: true, type: 'string', minLength: 1, maxLength: 50 },
  gender: { required: true, enum: ['male', 'female'] },
  dormitory_id: { type: 'number', integer: true, min: 1 },
  bed_number: { type: 'number', integer: true, min: 1 },
  phone: { type: 'string', maxLength: 20 },
  email: { type: 'string', maxLength: 100, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, patternMessage: '邮箱格式不正确' }
}), adminController.createStudent);
router.put('/students/:id', authMiddleware, adminMiddleware, validateIdParam, validateBody({
  student_number: { type: 'string', minLength: 1, maxLength: 20 },
  name: { type: 'string', minLength: 1, maxLength: 50 },
  gender: { enum: ['male', 'female'] },
  dormitory_id: { type: 'number', integer: true, min: 1 },
  bed_number: { type: 'number', integer: true, min: 1 },
  phone: { type: 'string', maxLength: 20 },
  email: { type: 'string', maxLength: 100, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, patternMessage: '邮箱格式不正确' }
}), adminController.updateStudent);
router.delete('/students/:id', authMiddleware, adminMiddleware, validateIdParam, adminController.deleteStudent);

router.get('/users', authMiddleware, adminMiddleware, adminController.getAllUsers);
router.put('/users/:id/role', authMiddleware, adminMiddleware, validateIdParam, validateBody({
  role: { required: true, enum: ['admin', 'student'] }
}), adminController.updateUserRole);

router.get('/logistics-services', authMiddleware, adminMiddleware, adminController.getAllLogisticsServices);
router.post('/logistics-services', authMiddleware, adminMiddleware, validateBody({
  name: { required: true, type: 'string', minLength: 1, maxLength: 100 },
  type: { required: true, enum: ['repair', 'cleaning', 'maintenance', 'other'] },
  description: { type: 'string', maxLength: 2000 },
  contact: { type: 'string', maxLength: 50 },
  phone: { type: 'string', maxLength: 20 },
  available_hours: { type: 'string', maxLength: 50 },
  status: { enum: ['active', 'inactive'] }
}), adminController.createLogisticsService);
router.put('/logistics-services/:id', authMiddleware, adminMiddleware, validateIdParam, validateBody({
  name: { type: 'string', minLength: 1, maxLength: 100 },
  type: { enum: ['repair', 'cleaning', 'maintenance', 'other'] },
  description: { type: 'string', maxLength: 2000 },
  contact: { type: 'string', maxLength: 50 },
  phone: { type: 'string', maxLength: 20 },
  available_hours: { type: 'string', maxLength: 50 },
  status: { enum: ['active', 'inactive'] }
}), adminController.updateLogisticsService);
router.delete('/logistics-services/:id', authMiddleware, adminMiddleware, validateIdParam, adminController.deleteLogisticsService);

router.get('/life-services', authMiddleware, adminMiddleware, adminController.getAllLifeServices);
router.post('/life-services', authMiddleware, adminMiddleware, validateBody({
  name: { required: true, type: 'string', minLength: 1, maxLength: 100 },
  type: { required: true, enum: ['canteen', 'library', 'sports', 'medical', 'other'] },
  description: { type: 'string', maxLength: 2000 },
  location: { type: 'string', maxLength: 200 },
  contact: { type: 'string', maxLength: 50 },
  phone: { type: 'string', maxLength: 20 },
  available_hours: { type: 'string', maxLength: 50 },
  status: { enum: ['active', 'inactive'] }
}), adminController.createLifeService);
router.put('/life-services/:id', authMiddleware, adminMiddleware, validateIdParam, validateBody({
  name: { type: 'string', minLength: 1, maxLength: 100 },
  type: { enum: ['canteen', 'library', 'sports', 'medical', 'other'] },
  description: { type: 'string', maxLength: 2000 },
  location: { type: 'string', maxLength: 200 },
  contact: { type: 'string', maxLength: 50 },
  phone: { type: 'string', maxLength: 20 },
  available_hours: { type: 'string', maxLength: 50 },
  status: { enum: ['active', 'inactive'] }
}), adminController.updateLifeService);
router.delete('/life-services/:id', authMiddleware, adminMiddleware, validateIdParam, adminController.deleteLifeService);

router.get('/service-requests', authMiddleware, adminMiddleware, validatePagination, adminController.getAllServiceRequests);
router.put('/service-requests/:id/handle', authMiddleware, adminMiddleware, validateIdParam, validateBody({
  status: { required: true, enum: ['pending', 'processing', 'completed', 'rejected'] },
  handle_remark: { type: 'string', maxLength: 1000 }
}), adminController.handleServiceRequest);

module.exports = router;