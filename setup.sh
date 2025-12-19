#!/bin/bash

# TeslaWrapUI 项目安装脚本
echo "🚗 TeslaWrapUI 项目安装开始..."

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js (版本 >= 16)"
    exit 1
fi

# 检查MongoDB是否安装
if ! command -v mongod &> /dev/null; then
    echo "❌ MongoDB 未安装"
    echo ""
    echo "📋 MongoDB安装指南："
    echo ""
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo "🍺 macOS (使用Homebrew):"
        echo "   brew tap mongodb/brew"
        echo "   brew install mongodb-community"
        echo "   brew services start mongodb/brew/mongodb-community"
        echo ""
        echo "📦 或者下载MongoDB Community Server:"
        echo "   https://www.mongodb.com/try/download/community"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        echo "🐧 Ubuntu/Debian:"
        echo "   sudo apt update"
        echo "   sudo apt install -y mongodb"
        echo "   sudo systemctl start mongodb"
        echo ""
        echo "🎩 CentOS/RHEL:"
        echo "   sudo yum install -y mongodb-org"
        echo "   sudo systemctl start mongod"
    else
        echo "🌐 其他系统请访问: https://docs.mongodb.com/manual/installation/"
    fi
    echo ""
    echo "⚠️  请先安装MongoDB后再继续"
    echo ""
    read -p "是否继续安装项目依赖? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo "📦 安装项目依赖..."

# 安装根目录依赖
npm install

# 安装服务端依赖
echo "📦 安装服务端依赖..."
cd server && npm install && cd ..

# 安装客户端依赖
echo "📦 安装客户端依赖..."
cd client && npm install && cd ..

# 创建环境变量文件
if [ ! -f "server/.env" ]; then
    echo "⚙️  创建环境变量文件..."
    cp server/.env.example server/.env
    echo "✅ 已创建 server/.env 文件，请根据需要修改配置"
fi

# 创建必要的目录
echo "📁 创建必要的目录..."
mkdir -p server/uploads/wraps
mkdir -p server/uploads/avatars
mkdir -p server/models

echo ""
echo "🎉 安装完成！"
echo ""
echo "📋 接下来的步骤："
echo "1. 启动MongoDB服务"
echo "2. 编辑 server/.env 文件配置数据库连接"
echo "3. 运行 npm run dev 启动开发服务器"
echo ""
echo "🌐 访问地址："
echo "   前端: http://localhost:3000"
echo "   后端: http://localhost:5000"
echo ""
echo "📚 更多信息请查看 README.md"