const Sequelize = require('sequelize');
const db = require('../config/database');

const User = db.define('User', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: Sequelize.STRING(50),
    allowNull: false,
    unique: true
  },
  password: {
    type: Sequelize.STRING(255),
    allowNull: false
  },
  role: {
    type: Sequelize.ENUM('admin', 'student'),
    allowNull: false,
    defaultValue: 'student'
  },
  name: {
    type: Sequelize.STRING(50),
    allowNull: false
  },
  phone: {
    type: Sequelize.STRING(20)
  },
  email: {
    type: Sequelize.STRING(100)
  },
  avatar: {
    type: Sequelize.STRING(255)
  }
}, {
  tableName: 'users',
  timestamps: true
});

module.exports = User;