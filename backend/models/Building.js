const Sequelize = require('sequelize');
const db = require('../config/database');

const Building = db.define('Building', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: Sequelize.STRING(50),
    allowNull: false
  },
  code: {
    type: Sequelize.STRING(20),
    allowNull: false,
    unique: true
  },
  floors: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  rooms_per_floor: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  total_rooms: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  manager: {
    type: Sequelize.STRING(50)
  },
  phone: {
    type: Sequelize.STRING(20)
  },
  address: {
    type: Sequelize.STRING(200)
  },
  status: {
    type: Sequelize.ENUM('active', 'maintenance', 'inactive'),
    defaultValue: 'active'
  }
}, {
  tableName: 'buildings',
  timestamps: true
});

module.exports = Building;