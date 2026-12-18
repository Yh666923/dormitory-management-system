const Sequelize = require('sequelize');
const db = require('../config/database');

const Dormitory = db.define('Dormitory', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  building_id: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  room_number: {
    type: Sequelize.STRING(20),
    allowNull: false
  },
  floor: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  capacity: {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 4
  },
  occupied: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  type: {
    type: Sequelize.ENUM('male', 'female'),
    allowNull: false
  },
  status: {
    type: Sequelize.ENUM('available', 'full', 'maintenance'),
    defaultValue: 'available'
  },
  facilities: {
    type: Sequelize.TEXT
  }
}, {
  tableName: 'dormitories',
  timestamps: true
});

module.exports = Dormitory;