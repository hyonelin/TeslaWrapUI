const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const path = require('path');
const { devModeHandler, requireDB, checkDBConnection } = require('./middleware/devMode');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

// 安全中间件
app.use(helmet());

// 速率限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100 // 限制每个IP 15分钟内最多100个请求
});
app.use(limiter);

// CORS配置
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));

// 解析JSON
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 开发模式中间件
app.use(devModeHandler);

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/models', express.static(path.join(__dirname, 'models')));

// 数据库连接
const connectDB = require('./config/database');
let dbConnected = false;

connectDB().then((conn) => {
  dbConnected = !!conn;
  if (!dbConnected) {
    console.log('🚀 服务器运行在开发模式（无数据库）');
    console.log('📝 用户认证和数据持久化功能将被禁用');
  }
}).catch(err => {
  console.error('数据库初始化失败:', err);
});

// 路由
app.use('/api/auth', requireDB, require('./routes/auth'));
app.use('/api/wraps', requireDB, require('./routes/wraps'));
app.use('/api/models', require('./routes/models')); // 不需要数据库
app.use('/api/admin', requireDB, require('./routes/admin'));
app.use('/api/anonymous', require('./routes/anonymous')); // 不需要数据库

// 模板路由 - 开发模式使用模拟数据
app.use('/api/templates', (req, res, next) => {
  if (!checkDBConnection()) {
    // 开发模式使用模拟模板
    require('./routes/mockTemplates')(req, res, next);
  } else {
    // 生产模式使用真实数据库
    require('./routes/templates')(req, res, next);
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({ message: '接口不存在' });
});

app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
});