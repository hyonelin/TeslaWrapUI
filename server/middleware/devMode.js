const mongoose = require('mongoose');

// 检查数据库连接状态
const checkDBConnection = () => {
  return mongoose.connection.readyState === 1;
};

// 开发模式中间件
const devModeHandler = (req, res, next) => {
  // 如果数据库未连接，添加开发模式标识
  if (!checkDBConnection()) {
    req.devMode = true;
    res.setHeader('X-Dev-Mode', 'true');
  }
  next();
};

// 需要数据库的路由保护
const requireDB = (req, res, next) => {
  if (!checkDBConnection()) {
    return res.status(503).json({
      message: '数据库服务不可用',
      devMode: true,
      suggestion: '请安装并启动MongoDB，或使用匿名设计功能'
    });
  }
  next();
};

module.exports = {
  devModeHandler,
  requireDB,
  checkDBConnection
};