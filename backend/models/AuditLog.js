const Sequelize = require('sequelize');
const db = require('../config/database');

const AuditLog = db.define('AuditLog', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: Sequelize.INTEGER
  },
  method: {
    type: Sequelize.STRING(10),
    allowNull: false
  },
  path: {
    type: Sequelize.STRING(255),
    allowNull: false
  },
  status: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  ip: {
    type: Sequelize.STRING(45)
  },
  request_id: {
    type: Sequelize.STRING(100)
  }
}, {
  tableName: 'audit_logs',
  timestamps: true,
  updatedAt: false
});

module.exports = AuditLog;
