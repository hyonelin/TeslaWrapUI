#!/bin/bash

echo "🚀 TeslaWrapUI 快速启动（无数据库模式）"
echo ""

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js (版本 >= 16)"
    echo "   下载地址: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js 已安装: $(node --version)"

# 检查是否已安装依赖
if [ ! -d "node_modules" ] || [ ! -d "server/node_modules" ] || [ ! -d "client/node_modules" ]; then
    echo "📦 安装项目依赖..."
    
    # 安装根目录依赖
    npm install
    
    # 检查server目录是否存在
    if [ -d "server" ]; then
        # 安装服务端依赖
        echo "📦 安装服务端依赖..."
        cd server && npm install && cd ..
    else
        echo "⚠️  server目录不存在，跳过服务端依赖安装"
    fi
    
    # 检查client目录是否存在
    if [ -d "client" ]; then
        # 安装客户端依赖
        echo "📦 安装客户端依赖..."
        cd client && npm install && cd ..
    else
        echo "⚠️  client目录不存在，跳过客户端依赖安装"
    fi
    
    echo "✅ 依赖安装完成"
else
    echo "✅ 依赖已安装"
fi

# 创建环境变量文件
if [ ! -f "server/.env" ]; then
    echo "⚙️  创建环境变量文件..."
    cp server/.env.example server/.env
    
    # 设置开发模式
    echo "NODE_ENV=development" >> server/.env
    echo "✅ 环境变量文件已创建"
fi

# 创建必要的目录
echo "📁 创建必要的目录..."
mkdir -p server/uploads/wraps
mkdir -p server/uploads/temp
mkdir -p server/uploads/avatars
mkdir -p server/models

echo ""
echo "🎉 快速启动完成！"
echo ""
echo "🚀 启动开发服务器:"
echo "   npm run dev"
echo ""
echo "🌐 访问地址:"
echo "   前端: http://localhost:3001"
echo "   后端: http://localhost:5001"
echo ""
echo "📝 注意事项:"
echo "   • 当前运行在开发模式（无数据库）"
echo "   • 用户认证功能将被禁用"
echo "   • 数据不会持久化保存"
echo "   • 匿名设计功能正常可用"
echo ""
echo "💾 如需完整功能，请安装MongoDB:"
echo "   macOS: brew install mongodb-community"
echo "   Ubuntu: sudo apt install mongodb"
echo ""