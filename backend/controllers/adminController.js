const { Building, Dormitory, Student, User, LogisticsService, LifeService, ServiceRequest } = require('../models');
const { Op } = require('sequelize');
const Sequelize = require('sequelize');
const { success, paginated, failure } = require('../utils/response');
const db = require('../config/database');

const getStatistics = async (req, res) => {
  try {
    const totalBuildings = await Building.count();
    const totalDormitories = await Dormitory.count();
    const totalStudents = await Student.count();
    const activeStudents = await Student.count({ where: { status: 'active' } });
    const totalUsers = await User.count();
    const pendingRequests = await ServiceRequest.count({ where: { status: 'pending' } });
    
    const dormitoriesByBuilding = await Building.findAll({
      attributes: ['id', 'name', 'total_rooms'],
      include: [{
        model: Dormitory,
        as: 'dormitories',
        attributes: ['id', 'room_number', 'occupied', 'capacity', 'status']
      }]
    });

    const requestsByStatus = await ServiceRequest.findAll({
      attributes: ['status', [Sequelize.fn('COUNT', '*'), 'count']],
      group: ['status']
    });

    success(res, {
      totalBuildings,
      totalDormitories,
      totalStudents,
      activeStudents,
      totalUsers,
      pendingRequests,
      dormitoriesByBuilding,
      requestsByStatus
    }, '获取统计数据成功');
  } catch (error) {
    failure(res, '获取统计数据失败', 500);
  }
};

const getAllBuildings = async (req, res) => {
  try {
    const buildings = await Building.findAll();
    success(res, buildings, '获取楼宇列表成功');
  } catch (error) {
    failure(res, '获取楼宇列表失败', 500);
  }
};

const createBuilding = async (req, res) => {
  try {
    const building = await Building.create(req.body);
    success(res, building, '楼宇创建成功', 201);
  } catch (error) {
    failure(res, '创建楼宇失败', 500);
  }
};

const updateBuilding = async (req, res) => {
  try {
    const { id } = req.params;
    const building = await Building.findByPk(id);
    if (!building) {
      return failure(res, '楼宇不存在', 404);
    }
    await building.update(req.body);
    success(res, building, '楼宇更新成功');
  } catch (error) {
    failure(res, '更新楼宇失败', 500);
  }
};

const deleteBuilding = async (req, res) => {
  try {
    const { id } = req.params;
    const building = await Building.findByPk(id);
    if (!building) {
      return failure(res, '楼宇不存在', 404);
    }
    const dormitoryCount = await Dormitory.count({ where: { building_id: id } });
    if (dormitoryCount > 0) {
      return failure(res, '楼宇仍有关联宿舍，无法删除', 409);
    }
    await building.destroy();
    success(res, null, '删除成功');
  } catch (error) {
    failure(res, '删除楼宇失败', 500);
  }
};

const getAllDormitories = async (req, res) => {
  try {
    const { building_id, status } = req.query;
    const where = {};
    if (building_id) where.building_id = building_id;
    if (status) where.status = status;

    const dormitories = await Dormitory.findAll({
      where,
      include: [{ model: Building, as: 'building', attributes: ['name'] }]
    });
    success(res, dormitories, '获取宿舍列表成功');
  } catch (error) {
  }
};

const createDormitory = async (req, res) => {
  try {
    const building = await Building.findByPk(req.body.building_id);
    if (!building) {
      return failure(res, '楼宇不存在', 404);
    }

    const occupied = req.body.occupied ?? 0;
    if (occupied > req.body.capacity) {
      return failure(res, '已入住人数不能超过宿舍容量', 422);
    }

    const dormitory = await Dormitory.create({
      ...req.body,
      occupied,
      status: req.body.status || (occupied >= req.body.capacity ? 'full' : 'available')
    });
    success(res, dormitory, '宿舍创建成功', 201);
  } catch (error) {
    failure(res, '创建宿舍失败', 500);
  }
};

const updateDormitory = async (req, res) => {
  try {
    const { id } = req.params;
    const dormitory = await Dormitory.findByPk(id);
    if (!dormitory) {
      return failure(res, '宿舍不存在', 404);
    }
    if (req.body.building_id) {
      const building = await Building.findByPk(req.body.building_id);
      if (!building) {
        return failure(res, '楼宇不存在', 404);
      }
    }

    const capacity = req.body.capacity ?? dormitory.capacity;
    const occupied = req.body.occupied ?? dormitory.occupied;
    if (occupied > capacity) {
      return failure(res, '已入住人数不能超过宿舍容量', 422);
    }

    await dormitory.update({
      ...req.body,
      status: req.body.status || (occupied >= capacity ? 'full' : 'available')
    });
    success(res, dormitory, '宿舍更新成功');
  } catch (error) {
    failure(res, '更新宿舍失败', 500);
  }
};

const deleteDormitory = async (req, res) => {
  try {
    const { id } = req.params;
    const dormitory = await Dormitory.findByPk(id);
    if (!dormitory) {
      return failure(res, '宿舍不存在', 404);
    }
    const assignedCount = await Student.count({ where: { dormitory_id: id } });
    if (assignedCount > 0) {
      return failure(res, '宿舍仍有学生，无法删除', 409);
    }
    await dormitory.destroy();
    success(res, null, '删除成功');
  } catch (error) {
    failure(res, '删除宿舍失败', 500);
  }
};

const getAllStudents = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, keyword, status } = req.query;
    const offset = (page - 1) * pageSize;
    const where = {};

    if (keyword) {
      where[Op.or] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { student_number: { [Op.like]: `%${keyword}%` } }
      ];
    }
    if (status) where.status = status;

    const { count, rows } = await Student.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['username', 'phone', 'email'] },
        { model: Dormitory, as: 'dormitory', attributes: ['room_number'] }
      ],
      offset,
      limit: parseInt(pageSize),
      order: [['createdAt', 'DESC']]
    });

    paginated(res, rows, {
      total: count,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    }, '获取学生列表成功');
  } catch (error) {
    failure(res, '获取学生列表失败', 500);
  }
};

const createStudent = async (req, res) => {
  try {
    const { username, password, ...studentData } = req.body;
    if (!username) {
      return failure(res, '用户名不能为空', 422);
    }
    const { hashPassword } = require('../utils/password');
    const hashedPassword = await hashPassword(password || '123456');

    const studentWithUser = await db.transaction(async (transaction) => {
      if (await User.findOne({ where: { username }, transaction })) {
        throw Object.assign(new Error('用户名已存在'), { statusCode: 409 });
      }
      if (await Student.findOne({ where: { student_number: studentData.student_number }, transaction })) {
        throw Object.assign(new Error('学号已存在'), { statusCode: 409 });
      }

      let dormitory = null;
      if (studentData.dormitory_id) {
        dormitory = await Dormitory.findByPk(studentData.dormitory_id, {
          transaction,
          lock: transaction.LOCK.UPDATE
        });
        if (!dormitory) {
          throw Object.assign(new Error('宿舍不存在'), { statusCode: 404 });
        }
        if (dormitory.occupied >= dormitory.capacity) {
          throw Object.assign(new Error('宿舍已满，无法分配'), { statusCode: 409 });
        }
        if (studentData.bed_number) {
          const bedOccupied = await Student.findOne({
            where: {
              dormitory_id: studentData.dormitory_id,
              bed_number: studentData.bed_number
            },
            transaction
          });
          if (bedOccupied) {
            throw Object.assign(new Error('该床位已被占用'), { statusCode: 409 });
          }
        }
      }

      const user = await User.create({
        username,
        password: hashedPassword,
        name: studentData.name,
        phone: studentData.phone,
        email: studentData.email,
        role: 'student'
      }, { transaction });

      const student = await Student.create({
        ...studentData,
        user_id: user.id
      }, { transaction });

      if (dormitory) {
        const occupied = dormitory.occupied + 1;
        await dormitory.update({
          occupied,
          status: occupied >= dormitory.capacity ? 'full' : 'available'
        }, { transaction });
      }

      return Student.findByPk(student.id, {
        transaction,
        include: [
          { model: User, as: 'user', attributes: ['username', 'phone', 'email'] },
          { model: Dormitory, as: 'dormitory', attributes: ['room_number'] }
        ]
      });
    });

    success(res, studentWithUser, '学生创建成功', 201);
  } catch (error) {
    if (error.statusCode) {
      return failure(res, error.message, error.statusCode);
    }
    failure(res, '创建学生失败', 500);
  }
};

const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, ...studentData } = req.body;
    const updatedStudent = await db.transaction(async (transaction) => {
      const student = await Student.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!student) {
        throw Object.assign(new Error('学生不存在'), { statusCode: 404 });
      }
      const oldDormitoryId = student.dormitory_id;

      if (studentData.dormitory_id !== undefined && studentData.dormitory_id !== oldDormitoryId) {
        if (studentData.dormitory_id) {
          const newDormitory = await Dormitory.findByPk(studentData.dormitory_id, {
            transaction,
            lock: transaction.LOCK.UPDATE
          });
          if (!newDormitory) {
            throw Object.assign(new Error('宿舍不存在'), { statusCode: 404 });
          }
          if (newDormitory.occupied >= newDormitory.capacity) {
            throw Object.assign(new Error('宿舍已满，无法分配'), { statusCode: 409 });
          }
        }
      }

      if (studentData.dormitory_id && studentData.bed_number) {
        const bedOccupied = await Student.findOne({
          where: {
            dormitory_id: studentData.dormitory_id,
            bed_number: studentData.bed_number,
            id: { [Op.ne]: student.id }
          },
          transaction
        });
        if (bedOccupied) {
          throw Object.assign(new Error('该床位已被占用'), { statusCode: 409 });
        }
      }

      await student.update(studentData, { transaction });

      if (username) {
        const user = await User.findByPk(student.user_id, { transaction, lock: transaction.LOCK.UPDATE });
        if (user) {
          await user.update({ username }, { transaction });
        }
      }

      if (studentData.dormitory_id !== undefined && studentData.dormitory_id !== oldDormitoryId) {
        if (oldDormitoryId) {
          const oldDormitory = await Dormitory.findByPk(oldDormitoryId, {
            transaction,
            lock: transaction.LOCK.UPDATE
          });
          if (oldDormitory) {
            const occupied = Math.max(0, oldDormitory.occupied - 1);
            await oldDormitory.update({
              occupied,
              status: occupied >= oldDormitory.capacity ? 'full' : 'available'
            }, { transaction });
          }
        }

        if (studentData.dormitory_id) {
          const newDormitory = await Dormitory.findByPk(studentData.dormitory_id, {
            transaction,
            lock: transaction.LOCK.UPDATE
          });
          if (newDormitory) {
            const occupied = newDormitory.occupied + 1;
            await newDormitory.update({
              occupied,
              status: occupied >= newDormitory.capacity ? 'full' : 'available'
            }, { transaction });
          }
        }
      }

      return student;
    });

    success(res, updatedStudent, '学生更新成功');
  } catch (error) {
    if (error.statusCode) {
      return failure(res, error.message, error.statusCode);
    }
    failure(res, '更新学生失败', 500);
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    await db.transaction(async (transaction) => {
      const student = await Student.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!student) {
        throw Object.assign(new Error('学生不存在'), { statusCode: 404 });
      }
      if (student.dormitory_id) {
        const dormitory = await Dormitory.findByPk(student.dormitory_id, {
          transaction,
          lock: transaction.LOCK.UPDATE
        });
        if (dormitory) {
          const occupied = Math.max(0, dormitory.occupied - 1);
          await dormitory.update({
            occupied,
            status: occupied >= dormitory.capacity ? 'full' : 'available'
          }, { transaction });
        }
      }
      await student.destroy({ transaction });
    });
    success(res, null, '删除成功');
  } catch (error) {
    if (error.statusCode) {
      return failure(res, error.message, error.statusCode);
    }
    failure(res, '删除学生失败', 500);
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] }
    });
    success(res, users, '获取用户列表成功');
  } catch (error) {
    failure(res, '获取用户列表失败', 500);
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const user = await User.findByPk(id);
    if (!user) {
      return failure(res, '用户不存在', 404);
    }
    if (req.user.id === user.id && role !== 'admin') {
      return failure(res, '不能移除自己的管理员角色', 409);
    }
    await user.update({ role });
    success(res, null, '更新成功');
  } catch (error) {
    failure(res, '更新用户角色失败', 500);
  }
};

const getAllLogisticsServices = async (req, res) => {
  try {
    const services = await LogisticsService.findAll();
    success(res, services, '获取后勤服务列表成功');
  } catch (error) {
    failure(res, '获取后勤服务列表失败', 500);
  }
};

const createLogisticsService = async (req, res) => {
  try {
    const service = await LogisticsService.create(req.body);
    success(res, service, '后勤服务创建成功', 201);
  } catch (error) {
    failure(res, '创建后勤服务失败', 500);
  }
};

const updateLogisticsService = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await LogisticsService.findByPk(id);
    if (!service) {
      return failure(res, '后勤服务不存在', 404);
    }
    await service.update(req.body);
    success(res, service, '后勤服务更新成功');
  } catch (error) {
    failure(res, '更新后勤服务失败', 500);
  }
};

const deleteLogisticsService = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await LogisticsService.findByPk(id);
    if (!service) {
      return failure(res, '后勤服务不存在', 404);
    }
    const requestCount = await ServiceRequest.count({
      where: { service_type: 'logistics', service_id: id }
    });
    if (requestCount > 0) {
      return failure(res, '该服务已有申请记录，无法删除', 409);
    }
    await service.destroy();
    success(res, null, '删除成功');
  } catch (error) {
    failure(res, '删除后勤服务失败', 500);
  }
};

const getAllLifeServices = async (req, res) => {
  try {
    const services = await LifeService.findAll();
    success(res, services, '获取生活服务列表成功');
  } catch (error) {
    failure(res, '获取生活服务列表失败', 500);
  }
};

const createLifeService = async (req, res) => {
  try {
    const service = await LifeService.create(req.body);
    success(res, service, '生活服务创建成功', 201);
  } catch (error) {
    failure(res, '创建生活服务失败', 500);
  }
};

const updateLifeService = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await LifeService.findByPk(id);
    if (!service) {
      return failure(res, '生活服务不存在', 404);
    }
    await service.update(req.body);
    success(res, service, '生活服务更新成功');
  } catch (error) {
  }
};

const deleteLifeService = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await LifeService.findByPk(id);
    if (!service) {
      return failure(res, '生活服务不存在', 404);
    }
    const requestCount = await ServiceRequest.count({
      where: { service_type: 'life', service_id: id }
    });
    if (requestCount > 0) {
      return failure(res, '该服务已有申请记录，无法删除', 409);
    }
    await service.destroy();
    success(res, null, '删除成功');
  } catch (error) {
  }
};

const getAllServiceRequests = async (req, res) => {
  try {
    const { status, service_type, page = 1, pageSize = 10 } = req.query;
    const offset = (page - 1) * pageSize;
    const where = {};

    if (status) where.status = status;
    if (service_type) where.service_type = service_type;

    const { count, rows } = await ServiceRequest.findAndCountAll({
      where,
      include: [
        { model: Student, as: 'student', attributes: ['name', 'student_number'] }
      ],
      offset,
      limit: parseInt(pageSize),
      order: [['createdAt', 'DESC']]
    });

    paginated(res, rows, {
      total: count,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    }, '获取服务请求列表成功');
  } catch (error) {
    failure(res, '获取服务请求列表失败', 500);
  }
};

const handleServiceRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, handle_remark } = req.body;
    const request = await ServiceRequest.findByPk(id);
    if (!request) {
      return failure(res, '服务请求不存在', 404);
    }
    if (request.status === 'completed' && status !== 'completed') {
      return failure(res, '已完成的请求不能回退状态', 409);
    }
    if (request.status === 'rejected' && status !== 'rejected') {
      return failure(res, '已取消的请求不能重新处理', 409);
    }
    await request.update({
      status,
      handler_id: req.user.id,
      handle_time: new Date(),
      handle_remark
    });
    success(res, null, '处理成功');
  } catch (error) {
    failure(res, '处理服务请求失败', 500);
  }
};

module.exports = {
  getStatistics,
  getAllBuildings,
  createBuilding,
  updateBuilding,
  deleteBuilding,
  getAllDormitories,
  createDormitory,
  updateDormitory,
  deleteDormitory,
  getAllStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getAllUsers,
  updateUserRole,
  getAllLogisticsServices,
  createLogisticsService,
  updateLogisticsService,
  deleteLogisticsService,
  getAllLifeServices,
  createLifeService,
  updateLifeService,
  deleteLifeService,
  getAllServiceRequests,
  handleServiceRequest
};