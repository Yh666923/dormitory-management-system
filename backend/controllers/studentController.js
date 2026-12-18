const { Student, Dormitory, LogisticsService, LifeService, ServiceRequest } = require('../models');
const { success, paginated, failure } = require('../utils/response');

const getStudentProfile = async (req, res) => {
  try {
    const student = await Student.findOne({
      where: { user_id: req.user.id },
      include: [
        { model: Dormitory, as: 'dormitory', attributes: ['room_number', 'building_id'] }
      ]
    });
    success(res, student, '获取学生信息成功');
  } catch (error) {
    failure(res, '获取学生信息失败', 500);
  }
};

const updateStudentProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    await student.update(req.body);
    success(res, null, '更新成功');
  } catch (error) {
    failure(res, '更新学生信息失败', 500);
  }
};

const getLogisticsServices = async (req, res) => {
  try {
    const services = await LogisticsService.findAll({
      where: { status: 'active' }
    });
    success(res, services, '获取后勤服务列表成功');
  } catch (error) {
    failure(res, '获取后勤服务列表失败', 500);
  }
};

const getLifeServices = async (req, res) => {
  try {
    const services = await LifeService.findAll({
      where: { status: 'active' }
    });
    success(res, services, '获取生活服务列表成功');
  } catch (error) {
    failure(res, '获取生活服务列表失败', 500);
  }
};

const createServiceRequest = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    const { service_type, service_id, title, description, priority } = req.body;

    const serviceModel = service_type === 'logistics' ? LogisticsService : LifeService;
    const service = await serviceModel.findOne({
      where: { id: service_id, status: 'active' }
    });
    if (!service) {
      return failure(res, '所选服务不存在或已停用', 404);
    }

    const request = await ServiceRequest.create({
      student_id: student.id,
      service_type,
      service_id,
      title,
      description,
      priority: priority || 'medium'
    });

    success(res, request, '服务申请提交成功', 201);
  } catch (error) {
    failure(res, '创建服务请求失败', 500);
  }
};

const getMyServiceRequests = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    const { status, page = 1, pageSize = 10 } = req.query;
    const where = { student_id: student.id };
    if (status) where.status = status;

    const offset = (Number(page) - 1) * Number(pageSize);
    const { count, rows } = await ServiceRequest.findAndCountAll({
      where,
      offset,
      limit: Number(pageSize),
      order: [['createdAt', 'DESC']]
    });

    paginated(res, rows, {
      total: count,
      page: Number(page),
      pageSize: Number(pageSize)
    }, '获取我的服务请求成功');
  } catch (error) {
    failure(res, '获取我的服务请求失败', 500);
  }
};

const cancelServiceRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    const request = await ServiceRequest.findOne({
      where: { id, student_id: student.id }
    });

    if (!request) {
      return failure(res, '服务请求不存在', 404);
    }

    if (request.status !== 'pending') {
      return failure(res, '只能取消待处理的请求', 400);
    }

    await request.update({ status: 'rejected' });
    success(res, null, '取消成功');
  } catch (error) {
    failure(res, '取消服务请求失败', 500);
  }
};

module.exports = {
  getStudentProfile,
  updateStudentProfile,
  getLogisticsServices,
  getLifeServices,
  createServiceRequest,
  getMyServiceRequests,
  cancelServiceRequest
};