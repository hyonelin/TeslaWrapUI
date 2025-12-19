const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tesla-wrap-ui';
    
    console.log('🔗 尝试连接MongoDB...');
    
    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // 5秒超时
    });

    console.log(`✅ MongoDB连接成功: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('❌ MongoDB连接失败:', error.message);
    
    // 如果是开发环境且MongoDB连接失败，使用内存模式
    if (process.env.NODE_ENV === 'development') {
      console.log('🔄 切换到开发模式（无数据库）...');
      console.log('⚠️  注意：数据将不会持久化保存');
      return null;
    } else {
      process.exit(1);
    }
  }
};

module.exports = connectDB;