# 学生宿舍管理系统

基于 Vue 3 + Node.js + MySQL 的学生宿舍管理系统

## 技术栈

### 前端
- Vue 3
- Vue Router
- Pinia
- Element Plus
- Axios
- Vite

### 后端
- Node.js
- Express
- Sequelize ORM
- JWT 认证
- MySQL

## 系统角色

### 管理员
- 统计中心
- 楼宇管理
- 宿舍管理
- 学生管理
- 用户权限管理
- 后勤服务管理
- 生活服务管理
- 服务请求处理

### 学生
- 个人中心
- 后勤服务申请
- 生活服务申请
- 服务请求查看

## 安装步骤

### 1. 数据库配置

创建 MySQL 数据库：

```sql
CREATE DATABASE dormitory_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. 后端配置

进入后端目录：

```bash
cd backend
```

安装依赖：

```bash
npm install
```

配置环境变量：

编辑 `.env` 文件，修改数据库配置：

```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=dormitory_management
JWT_SECRET=your_jwt_secret_key_here
```

初始化数据库：

```bash
node init.js
```

启动后端服务：

```bash
npm run dev
```

### 3. 前端配置

进入前端目录：

```bash
cd frontend
```

安装依赖：

```bash
npm install
```

启动前端服务：

```bash
npm run dev
```

## 测试账号

### 管理员
- 用户名: admin
- 密码: admin123

### 学生
- 用户名: student1
- 密码: 123456

- 用户名: student2
- 密码: 123456

## 项目结构

```
Project/
├── backend/                 # 后端服务
│   ├── config/             # 数据库配置
│   ├── controllers/        # 控制器
│   ├── models/             # 数据库模型
│   ├── routes/             # 路由
│   ├── middleware/         # 中间件
│   ├── utils/              # 工具函数
│   ├── app.js              # 入口文件
│   ├── init.js             # 数据库初始化脚本
│   └── package.json
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── api/           # API接口
│   │   ├── assets/        # 静态资源
│   │   ├── components/    # 公共组件
│   │   ├── router/        # 路由配置
│   │   ├── store/         # 状态管理
│   │   ├── utils/         # 工具函数
│   │   ├── views/         # 页面视图
│   │   │   ├── admin/    # 管理员页面
│   │   │   └── student/  # 学生页面
│   │   ├── App.vue
│   │   └── main.js
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## 功能模块

### 管理员功能
1. **统计中心** - 查看系统统计数据
2. **楼宇管理** - 楼宇的增删改查
3. **宿舍管理** - 宿舍的增删改查
4. **学生管理** - 学生信息的增删改查
5. **用户权限管理** - 用户角色管理
6. **后勤服务** - 后勤服务的增删改查
7. **生活服务** - 生活服务的增删改查
8. **服务请求** - 处理学生的服务请求
9. **个人中心** - 管理员个人信息管理

### 学生功能
1. **个人中心** - 查看和编辑个人信息
2. **后勤服务** - 查看和申请后勤服务
3. **生活服务** - 查看和申请生活服务
4. **我的请求** - 查看自己的服务请求状态

## 数据库设计

### 主要数据表
- users - 用户表
- buildings - 楼宇表
- dormitories - 宿舍表
- students - 学生信息表
- logistics_services - 后勤服务表
- life_services - 生活服务表
- service_requests - 服务请求表

## 开发说明

### 后端开发
- 后端服务运行在 `http://localhost:3000`
- API 前缀为 `/api`
- 使用 JWT 进行身份认证
- 使用 Sequelize ORM 进行数据库操作

### 前端开发
- 前端服务运行在 `http://localhost:5173`
- 使用 Vue Router 进行路由管理
- 使用 Pinia 进行状态管理
- 使用 Element Plus 组件库

## 注意事项

1. 首次运行前请确保 MySQL 服务已启动
2. 请修改 `.env` 文件中的数据库密码
3. 建议修改 JWT_SECRET 为更安全的密钥
4. 生产环境请使用更安全的密码策略

## Docker 部署

在项目根目录执行：

```bash
docker compose up --build
```

访问地址：

- 前端：`http://localhost`
- 后端：`http://localhost:3000`
- MySQL：`localhost:3306`

部署前请修改 `docker-compose.yml` 和 `backend/.env.example` 中的数据库密码与 JWT 密钥。

## 许可证

MIT