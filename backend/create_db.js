const mysql = require('mysql2/promise');
require('dotenv').config();

const createDatabase = async () => {
  try {
    console.log('正在连接 MySQL...');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    });

    console.log('连接成功！');
    console.log('正在创建数据库...');

    await connection.execute(
      `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );

    console.log(`数据库 ${process.env.DB_NAME} 创建成功！`);
    
    await connection.end();
    
    console.log('\n====================================');
    console.log('下一步：运行数据库初始化脚本');
    console.log('命令：cd backend && node init.js');
    console.log('====================================');
    
    process.exit(0);
  } catch (error) {
    console.error('创建数据库失败：', error.message);
    console.error('\n请检查：');
    console.error('1. MySQL 服务是否启动');
    console.error('2. 用户名和密码是否正确');
    console.error('3. root 用户是否有创建数据库的权限');
    process.exit(1);
  }
};

createDatabase();