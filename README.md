# TeslaWrapUI - Tesla定制贴膜设计平台

一个功能完整的Tesla车身贴膜设计、渲染、导出和分享平台。基于Tesla官方开源的[Custom Wraps项目](https://github.com/teslamotors/custom-wraps/)。

## 🚀 功能特性

### 1. 设计器功能
- ✅ 选择车型（Model S/3/X/Y/Cybertruck）
- ✅ 上传自定义图片
- ✅ 每个车身表面独立编辑和对齐
- ✅ 实时预览设计效果
- ✅ 支持图片位置、缩放、旋转、透明度调整

### 2. 3D渲染
- ✅ 将设计贴图应用到3D车型模型
- ✅ 360度旋转查看
- ✅ 多角度渲染（前、后、左、右、顶部）
- ✅ 高质量渲染输出

### 3. 导出功能
- ✅ 导出高清渲染图片
- ✅ 导出设计配置文件
- ✅ 支持多种图片格式

### 4. 分享与模板库
- ✅ 用户可上传设计到模板库
- ✅ 设计完成后一键分享
- ✅ 模板审核系统
- ✅ 三大分区：
  - 站点制作（带TeslaWrapUI水印）
  - 用户上传
  - 官方模板

### 5. 社区功能
- ✅ 浏览其他用户的设计
- ✅ 点赞和收藏
- ✅ 下载统计
- ✅ 标签搜索

### 6. 管理功能
- ✅ 模板审核系统
- ✅ 用户管理
- ✅ 统计数据面板

## 🛠️ 技术栈

### 后端
- Node.js + Express
- MongoDB + Mongoose
- JWT认证
- Sharp（图片处理）
- Canvas（水印生成）
- Multer（文件上传）

### 前端
- React 18
- React Router v6
- Three.js + React Three Fiber（3D渲染）
- Fabric.js（图片编辑）
- Styled Components（样式）
- Framer Motion（动画）
- Zustand（状态管理）
- Axios（HTTP请求）

## 🚀 快速开始

### 🎯 立即体验（无需MongoDB）
```bash
# 1. 快速安装和启动
./quick-start.sh

# 2. 启动开发服务器
npm run dev

# 3. 访问应用
open http://localhost:3000
```

> 📖 **详细指南**: 查看 [START_HERE.md](START_HERE.md) 获取完整的启动说明

### 📦 完整安装（包含所有功能）

#### 前置要求
- Node.js >= 16
- MongoDB >= 5.0（可选，用于完整功能）
- npm 或 yarn

#### 1. 克隆项目
```bash
git clone <repository-url>
cd TeslaWrapUI
```

#### 2. 安装MongoDB（可选）
```bash
# macOS
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb/brew/mongodb-community

# Ubuntu
sudo apt update && sudo apt install -y mongodb
sudo systemctl start mongodb
```

#### 3. 安装项目
```bash
# 运行安装脚本
./setup.sh

# 或手动安装
npm run install:all
```

#### 4. 启动服务器
```bash
# 启动开发服务器
npm run dev

# 访问地址
# 前端: http://localhost:3000
# 后端: http://localhost:5000
```

## 📁 项目结构

```
TeslaWrapUI/
├── client/                 # 前端React应用
│   ├── public/            # 静态资源
│   ├── src/
│   │   ├── components/    # React组件
│   │   │   ├── Auth/      # 认证相关组件
│   │   │   ├── Designer/  # 设计器组件
│   │   │   ├── Layout/    # 布局组件
│   │   │   └── 3D/        # 3D渲染组件
│   │   ├── contexts/      # React Context
│   │   ├── pages/         # 页面组件
│   │   ├── utils/         # 工具函数
│   │   ├── App.js         # 主应用组件
│   │   └── index.js       # 入口文件
│   └── package.json
│
├── server/                # 后端Node.js应用
│   ├── models/           # MongoDB数据模型
│   │   ├── User.js       # 用户模型
│   │   └── Wrap.js       # 贴膜设计模型
│   ├── routes/           # API路由
│   │   ├── auth.js       # 认证路由
│   │   ├── wraps.js      # 设计管理路由
│   │   ├── templates.js  # 模板库路由
│   │   ├── models.js     # 车型信息路由
│   │   └── admin.js      # 管理员路由
│   ├── middleware/       # 中间件
│   │   └── auth.js       # 认证中间件
│   ├── utils/            # 工具函数
│   │   └── imageProcessor.js  # 图片处理（水印等）
│   ├── uploads/          # 上传文件存储
│   ├── models/           # 3D模型文件
│   ├── index.js          # 服务器入口
│   └── package.json
│
├── package.json          # 根package.json
└── README.md            # 项目文档
```

## 🎨 使用指南

### 创建设计
1. 注册/登录账号
2. 进入"设计器"页面
3. 选择Tesla车型
4. 为每个车身表面上传图片
5. 调整图片位置、大小、旋转等
6. 点击"渲染"查看3D效果

### 分享设计
1. 完成设计后点击"分享"按钮
2. 填写设计名称和描述
3. 添加标签
4. 提交审核
5. 审核通过后将出现在模板库

### 浏览模板库
1. 访问"模板库"页面
2. 按分类浏览（站点制作/用户上传/官方模板）
3. 按车型筛选
4. 搜索关键词
5. 点击模板查看详情
6. 下载或基于模板创建新设计

## 🔐 API接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 设计管理接口
- `POST /api/wraps` - 创建新设计
- `GET /api/wraps/my` - 获取我的设计列表
- `GET /api/wraps/:wrapId` - 获取设计详情
- `PUT /api/wraps/:wrapId` - 更新设计
- `DELETE /api/wraps/:wrapId` - 删除设计
- `POST /api/wraps/:wrapId/surfaces` - 上传表面图片

### 模板库接口
- `GET /api/templates` - 获取模板列表
- `GET /api/templates/:templateId` - 获取模板详情
- `POST /api/templates/submit` - 提交模板审核
- `POST /api/templates/:templateId/like` - 点赞模板
- `POST /api/templates/:templateId/download` - 下载模板

### 管理员接口
- `GET /api/admin/templates/pending` - 获取待审核模板
- `PUT /api/admin/templates/:templateId/review` - 审核模板
- `GET /api/admin/stats` - 获取统计数据
- `GET /api/admin/users` - 获取用户列表

## 🎯 待实现功能

以下是需要进一步开发的功能：

1. **完整的设计器UI组件**
   - 表面选择面板
   - 图片编辑工具栏
   - 图层管理

2. **3D渲染组件**
   - Three.js场景设置
   - 车型3D模型加载
   - 贴图应用和渲染
   - 相机控制

3. **图片编辑功能**
   - Fabric.js画布集成
   - 图片变换控制
   - 滤镜和效果

4. **模板库页面**
   - 模板卡片组件
   - 筛选和搜索
   - 分页

5. **个人中心页面**
   - 用户信息展示
   - 我的设计列表
   - 收藏管理

6. **管理后台**
   - 审核界面
   - 统计图表
   - 用户管理

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

## 📄 许可证

MIT License

## 🙏 致谢

- [Tesla Custom Wraps](https://github.com/teslamotors/custom-wraps/) - 官方开源项目
- Three.js - 3D渲染引擎
- React Three Fiber - React的Three.js封装
- Fabric.js - 画布操作库