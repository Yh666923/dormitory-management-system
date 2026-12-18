# 数据库创建指南

## 方法一：使用 Navicat 创建数据库（推荐）

1. 打开 Navicat
2. 连接到 MySQL 服务器
   - 主机：localhost
   - 端口：3306
   - 用户名：root
   - 密码：123456
3. 右键点击连接，选择"新建数据库"
4. 填写数据库信息：
   - 数据库名：dormitory_management
   - 字符集：utf8mb4
   - 排序规则：utf8mb4_unicode_ci
5. 点击"确定"创建数据库

## 方法二：使用 MySQL 命令行创建数据库

1. 打开命令行（CMD 或 PowerShell）
2. 登录 MySQL：
   ```bash
   mysql -u root -p
   ```
3. 输入密码：123456
4. 创建数据库：
   ```sql
   CREATE DATABASE dormitory_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
5. 退出 MySQL：
   ```sql
   exit;
   ```

## 方法三：使用 SQL 文件创建

1. 打开 Navicat
2. 连接到 MySQL 服务器
3. 点击"查询" -> "新建查询"
4. 打开文件：`backend/create_database.sql`
5. 点击"运行"按钮执行 SQL

## 数据库创建完成后

在 `backend` 目录下运行初始化脚本：

```bash
cd backend
node init.js
```

这个脚本会：
- 自动创建所有数据表
- 插入初始测试数据
- 创建测试账号

## 测试账号

- 管理员: admin / admin123
- 学生1: student1 / 123456
- 学生2: student2 / 123456

## 常见问题

### 问题1：连接失败
- 检查 MySQL 服务是否启动
- 检查用户名和密码是否正确
- 检查端口是否正确（默认 3306）

### 问题2：权限不足
- 确保 root 用户有创建数据库的权限
- 可以尝试使用其他有权限的用户

### 问题3：字符集问题
- 确保使用 utf8mb4 字符集
- 确保排序规则为 utf8mb4_unicode_ci