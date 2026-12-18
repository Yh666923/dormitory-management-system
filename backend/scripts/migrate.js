const db = require('../config/database');
require('../models');

const migrate = async () => {
  try {
    await db.authenticate();
    await db.sync();
    console.log('数据库结构已同步（未删除或重建表）');
  } catch (error) {
    console.error('数据库迁移失败:', error.message);
    process.exitCode = 1;
  } finally {
    await db.close();
  }
};

migrate();
