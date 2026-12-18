const Sequelize = require('sequelize');
const db = require('../config/database');

const Student = db.define('Student', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: Sequelize.INTEGER,
    allowNull: false,
    unique: true
  },
  student_number: {
    type: Sequelize.STRING(20),
    allowNull: false,
    unique: true
  },
  name: {
    type: Sequelize.STRING(50),
    allowNull: false
  },
  gender: {
    type: Sequelize.ENUM('male', 'female'),
    allowNull: false
  },
  college: {
    type: Sequelize.STRING(50)
  },
  major: {
    type: Sequelize.STRING(50)
  },
  class_name: {
    type: Sequelize.STRING(30)
  },
  dormitory_id: {
    type: Sequelize.INTEGER
  },
  bed_number: {
    type: Sequelize.INTEGER
  },
  phone: {
    type: Sequelize.STRING(20)
  },
  email: {
    type: Sequelize.STRING(100)
  },
  id_card: {
    type: Sequelize.STRING(18)
  },
  enrollment_date: {
    type: Sequelize.DATE
  },
  status: {
    type: Sequelize.ENUM('active', 'graduated', 'suspended'),
    defaultValue: 'active'
  }
}, {
  tableName: 'students',
  timestamps: true
});

module.exports = Student;