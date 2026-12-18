const User = require('./User');
const Building = require('./Building');
const Dormitory = require('./Dormitory');
const Student = require('./Student');
const LogisticsService = require('./LogisticsService');
const LifeService = require('./LifeService');
const ServiceRequest = require('./ServiceRequest');
const AuditLog = require('./AuditLog');

User.hasOne(Student, { foreignKey: 'user_id', as: 'studentInfo' });
Student.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Building.hasMany(Dormitory, { foreignKey: 'building_id', as: 'dormitories' });
Dormitory.belongsTo(Building, { foreignKey: 'building_id', as: 'building' });

Dormitory.hasMany(Student, { foreignKey: 'dormitory_id', as: 'students' });
Student.belongsTo(Dormitory, { foreignKey: 'dormitory_id', as: 'dormitory' });

Student.hasMany(ServiceRequest, { foreignKey: 'student_id', as: 'serviceRequests' });
ServiceRequest.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

LogisticsService.hasMany(ServiceRequest, { 
  foreignKey: 'service_id', 
  as: 'requests',
  scope: {
    service_type: 'logistics'
  }
});

LifeService.hasMany(ServiceRequest, { 
  foreignKey: 'service_id', 
  as: 'requests',
  scope: {
    service_type: 'life'
  }
});

ServiceRequest.belongsTo(LogisticsService, { 
  foreignKey: 'service_id', 
  as: 'logisticsService',
  constraints: false
});

ServiceRequest.belongsTo(LifeService, { 
  foreignKey: 'service_id', 
  as: 'lifeService',
  constraints: false
});

module.exports = {
  User,
  Building,
  Dormitory,
  Student,
  LogisticsService,
  LifeService,
  ServiceRequest,
  AuditLog
};