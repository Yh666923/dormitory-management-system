const Sequelize = require('sequelize');
const db = require('../config/database');

const ServiceRequest = db.define('ServiceRequest', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  student_id: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  service_type: {
    type: Sequelize.ENUM('logistics', 'life'),
    allowNull: false
  },
  service_id: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  title: {
    type: Sequelize.STRING(200),
    allowNull: false
  },
  description: {
    type: Sequelize.TEXT
  },
  status: {
    type: Sequelize.ENUM('pending', 'processing', 'completed', 'rejected'),
    defaultValue: 'pending'
  },
  priority: {
    type: Sequelize.ENUM('low', 'medium', 'high'),
    defaultValue: 'medium'
  },
  handler_id: {
    type: Sequelize.INTEGER
  },
  handle_time: {
    type: Sequelize.DATE
  },
  handle_remark: {
    type: Sequelize.TEXT
  }
}, {
  tableName: 'service_requests',
  timestamps: true
});

module.exports = ServiceRequest;