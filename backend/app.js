require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || true,
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use((req, res, next) => {
  res.locals.requestId = req.header('x-request-id') || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  res.setHeader('x-request-id', res.locals.requestId);
  res.on('finish', () => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      AuditLog.create({
        user_id: req.user?.id || null,
        method: req.method,
        path: req.originalUrl?.slice(0, 255),
        status: res.statusCode,
        ip: req.ip?.slice(0, 45),
        request_id: res.locals.requestId
      }).catch(error => console.error('审计日志写入失败:', error.message));
    }
  });
  next();
});

const db = require('./config/database');
const models = require('./models');
const AuditLog = models.AuditLog;

db.authenticate()
  .then(() => console.log('数据库连接成功'))
  .catch(err => console.error('数据库连接失败:', err));

if (process.env.DB_SYNC_MODE === 'alter') {
  db.sync({ alter: true })
    .then(() => console.log('数据库同步成功'))
    .catch(err => console.error('数据库同步失败:', err));
}

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const studentRoutes = require('./routes/student');

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);

app.use((req, res, next) => {
  const error = new Error('接口不存在');
  error.status = 404;
  next(error);
});

app.use((error, req, res, next) => {
  const status = error.status || 500;
  const payload = {
    success: false,
    message: status === 500 ? '服务器内部错误' : error.message,
    requestId: res.locals.requestId
  };

  if (status === 500 && process.env.NODE_ENV !== 'production') {
    payload.error = error.message;
  }

  res.status(status).json(payload);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
});
