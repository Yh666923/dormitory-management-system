const Sequelize = require('sequelize');
const db = require('../config/database');

const LogisticsService = db.define('LogisticsService', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: Sequelize.STRING(100),
    allowNull: false
  },
  type: {
    type: Sequelize.ENUM('repair', 'cleaning', 'maintenance', 'other'),
    allowNull: false
  },
  description: {
    type: Sequelize.TEXT
  },
  contact: {
    type: Sequelize.STRING(50)
  },
  phone: {
    type: Sequelize.STRING(20)
  },
  available_hours: {
    type: Sequelize.STRING(50)
  },
  status: {
    type: Sequelize.ENUM('active', 'inactive'),
    defaultValue: 'active'
  }
}, {
  tableName: 'logistics_services',
  timestamps: true
});

module.exports = LogisticsService;