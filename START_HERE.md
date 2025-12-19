# 🚀 立即开始使用 TeslaWrapUI

## 🎯 两种启动方式

### 方式一：快速体验（推荐）
**无需安装MongoDB，立即开始设计！**

```bash
# 1. 快速安装和启动
./quick-start.sh

# 2. 启动开发服务器
npm run dev

# 3. 打开浏览器访问
open http://localhost:3000
```

**功能说明：**
- ✅ 完整的设计器功能
- ✅ 图片编辑和3D预览
- ✅ 匿名设计（无需登录）
- ❌ 用户注册/登录（需要数据库）
- ❌ 设计保存到云端（需要数据库）

### 方式二：完整功能
**需要MongoDB，支持所有功能**

```bash
# 1. 安装MongoDB
# macOS:
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb/brew/mongodb-community

# Ubuntu:
sudo apt update
sudo apt install -y mongodb
sudo systemctl start mongodb

# 2. 安装项目
./setup.sh

# 3. 启动服务器
npm run dev
```

**功能说明：**
- ✅ 所有设计器功能
- ✅ 用户注册/登录
- ✅ 设计保存和分享
- ✅ 模板库和社区功能

## 🎨 开始你的第一个设计

1. **访问设计器**
   - 打开 http://localhost:3000
   - 点击"设计器"

2. **创建设计**
   - 选择Tesla车型
   - 输入设计名称
   - 点击"创建"

3. **编辑表面**
   - 选择车身表面（如引擎盖）
   - 拖拽图片到编辑区
   - 调整位置、大小、透明度

4. **3D预览**
   - 切换到"3D预览"标签
   - 查看设计效果
   - 旋转查看不同角度

## 📁 获取3D模型文件（可选）

为了获得最佳的3D预览效果，你可以下载Tesla官方的3D模型：

```bash
# 1. 克隆Tesla官方仓库
git clone https://github.com/teslamotors/custom-wraps.git

# 2. 复制模型文件到项目
cp custom-wraps/models/*.glb server/models/

# 3. 重启服务器
npm run dev
```

## 🆘 遇到问题？

### MongoDB相关
- **错误**: `mongod: command not found`
  - **解决**: 使用快速启动模式 `./quick-start.sh`

- **错误**: `MongoDB连接失败`
  - **解决**: 确保MongoDB服务正在运行

### 依赖安装
- **错误**: `npm install` 失败
  - **解决**: 确保Node.js版本 >= 16

### 3D预览
- **显示**: "3D模型加载失败"
  - **说明**: 这是正常的，3D模型文件需要单独获取
  - **解决**: 按照上面的步骤获取模型文件

## 🎉 开始设计！

现在你已经准备好了！选择一种启动方式，开始创建你的Tesla贴膜设计吧！

```bash
# 快速开始（推荐）
./quick-start.sh && npm run dev
```

访问 http://localhost:3000 开始你的设计之旅！🚗✨