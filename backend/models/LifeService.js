const Sequelize = require('sequelize');
const db = require('../config/database');

const LifeService = db.define('LifeService', {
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
    type: Sequelize.ENUM('canteen', 'library', 'sports', 'medical', 'other'),
    allowNull: false
  },
  description: {
    type: Sequelize.TEXT
  },
  location: {
    type: Sequelize.STRING(200)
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
  tableName: 'life_services',
  timestamps: true
});

module.exports = LifeService;