# 开发指南

## 🚀 快速开始

### 1. 环境准备
```bash
# 克隆项目
git clone <repository-url>
cd TeslaWrapUI

# 运行安装脚本
./setup.sh

# 或手动安装
npm run install:all
```

### 2. 配置环境变量
```bash
# 复制环境变量模板
cp server/.env.example server/.env

# 编辑配置文件
vim server/.env
```

### 3. 启动开发服务器
```bash
# 同时启动前后端
npm run dev

# 或分别启动
npm run server:dev  # 后端
npm run client:dev  # 前端
```

## 📁 项目架构

### 后端架构 (server/)
```
server/
├── index.js              # 服务器入口
├── models/               # 数据模型
│   ├── User.js          # 用户模型
│   └── Wrap.js          # 贴膜设计模型
├── routes/              # API路由
│   ├── auth.js          # 认证相关
│   ├── wraps.js         # 设计管理
│   ├── templates.js     # 模板库
│   ├── models.js        # 车型信息
│   └── admin.js         # 管理功能
├── middleware/          # 中间件
│   └── auth.js          # 认证中间件
├── utils/               # 工具函数
│   └── imageProcessor.js # 图片处理
├── uploads/             # 文件上传目录
└── models/              # 3D模型文件
```

### 前端架构 (client/src/)
```
client/src/
├── App.js               # 主应用组件
├── index.js             # 入口文件
├── components/          # 可复用组件
│   ├── Auth/           # 认证组件
│   ├── Designer/       # 设计器组件
│   ├── Layout/         # 布局组件
│   └── 3D/             # 3D渲染组件
├── contexts/           # React Context
│   ├── AuthContext.js  # 认证状态
│   └── WrapContext.js  # 设计状态
├── pages/              # 页面组件
│   ├── Home.js         # 首页
│   ├── Login.js        # 登录页
│   ├── Register.js     # 注册页
│   ├── Designer.js     # 设计器
│   ├── Gallery.js      # 模板库
│   └── Profile.js      # 个人中心
└── utils/              # 工具函数
```

## 🛠️ 核心功能开发

### 1. 设计器组件开发

#### 图片编辑器 (Fabric.js)
```javascript
// client/src/components/Designer/ImageEditor.js
import { fabric } from 'fabric';

const ImageEditor = ({ surface, onUpdate }) => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);

  useEffect(() => {
    const fabricCanvas = new fabric.Canvas(canvasRef.current);
    setCanvas(fabricCanvas);
    
    return () => fabricCanvas.dispose();
  }, []);

  const handleImageUpload = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      fabric.Image.fromURL(e.target.result, (img) => {
        canvas.add(img);
        canvas.renderAll();
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <canvas ref={canvasRef} width={800} height={600} />
      <input type="file" onChange={(e) => handleImageUpload(e.target.files[0])} />
    </div>
  );
};
```

#### 3D渲染器 (Three.js)
```javascript
// client/src/components/Designer/3DRenderer.js
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';

const CarModel = ({ modelPath, textures }) => {
  const { scene } = useGLTF(modelPath);
  
  useEffect(() => {
    // 应用贴图到模型
    scene.traverse((child) => {
      if (child.isMesh && textures[child.name]) {
        const texture = new THREE.TextureLoader().load(textures[child.name]);
        child.material.map = texture;
      }
    });
  }, [scene, textures]);

  return <primitive object={scene} />;
};

const Renderer3D = ({ carModel, surfaces }) => {
  const textures = surfaces.reduce((acc, surface) => {
    acc[surface.name] = surface.imageUrl;
    return acc;
  }, {});

  return (
    <Canvas>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      <CarModel modelPath={`/models/${carModel}.glb`} textures={textures} />
      <OrbitControls />
    </Canvas>
  );
};
```

### 2. 图片处理服务

#### 水印添加
```javascript
// server/utils/imageProcessor.js
const addWatermark = async (inputPath, outputPath) => {
  const image = sharp(inputPath);
  const { width, height } = await image.metadata();
  
  // 创建水印SVG
  const watermarkSVG = `
    <svg width="100" height="30">
      <text x="50%" y="50%" text-anchor="middle" fill="white" font-size="12">
        TeslaWrapUI
      </text>
    </svg>
  `;
  
  const watermarkBuffer = Buffer.from(watermarkSVG);
  
  await image
    .composite([{
      input: watermarkBuffer,
      left: width - 120,
      top: height - 50,
      blend: 'over'
    }])
    .toFile(outputPath);
};
```

#### 3D渲染 (服务端)
```javascript
// server/utils/3dRenderer.js
const puppeteer = require('puppeteer');

const render3DModel = async (carModel, surfaces, angle) => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // 生成包含Three.js的HTML页面
  const html = generateRenderHTML(carModel, surfaces, angle);
  await page.setContent(html);
  
  // 等待渲染完成
  await page.waitForSelector('#render-complete');
  
  // 截图
  const screenshot = await page.screenshot({
    type: 'png',
    clip: { x: 0, y: 0, width: 1920, height: 1080 }
  });
  
  await browser.close();
  return screenshot;
};
```

### 3. 数据库设计

#### 用户模型扩展
```javascript
// server/models/User.js
const userSchema = new mongoose.Schema({
  // ... 基础字段
  preferences: {
    defaultCarModel: String,
    theme: { type: String, default: 'dark' },
    notifications: {
      email: { type: Boolean, default: true },
      browser: { type: Boolean, default: true }
    }
  },
  subscription: {
    plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
    expiresAt: Date,
    features: [String]
  },
  socialLinks: {
    instagram: String,
    twitter: String,
    website: String
  }
});
```

#### 设计模型扩展
```javascript
// server/models/Wrap.js
const wrapSchema = new mongoose.Schema({
  // ... 基础字段
  version: { type: Number, default: 1 },
  history: [{
    version: Number,
    changes: String,
    timestamp: Date,
    surfaces: [wrapSurfaceSchema]
  }],
  collaboration: {
    isCollaborative: { type: Boolean, default: false },
    collaborators: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      role: { type: String, enum: ['viewer', 'editor', 'admin'] },
      addedAt: Date
    }]
  },
  analytics: {
    viewsHistory: [{
      date: Date,
      count: Number
    }],
    downloadSources: [{
      source: String, // 'gallery', 'direct', 'social'
      count: Number
    }]
  }
});
```

## 🎨 UI/UX 开发指南

### 设计系统
```javascript
// client/src/styles/theme.js
export const theme = {
  colors: {
    primary: '#ff0000',
    primaryDark: '#cc0000',
    background: '#0a0a0a',
    surface: '#1a1a1a',
    text: '#ffffff',
    textSecondary: '#cccccc',
    border: '#333333'
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px'
  },
  breakpoints: {
    mobile: '768px',
    tablet: '1024px',
    desktop: '1200px'
  }
};
```

### 响应式设计
```javascript
// client/src/styles/responsive.js
export const mobile = (styles) => `
  @media (max-width: ${theme.breakpoints.mobile}) {
    ${styles}
  }
`;

export const tablet = (styles) => `
  @media (max-width: ${theme.breakpoints.tablet}) {
    ${styles}
  }
`;
```

## 🧪 测试策略

### 单元测试
```javascript
// client/src/components/__tests__/Designer.test.js
import { render, screen, fireEvent } from '@testing-library/react';
import Designer from '../Designer';

describe('Designer Component', () => {
  test('renders car model selector', () => {
    render(<Designer />);
    expect(screen.getByText('Model 3')).toBeInTheDocument();
  });

  test('handles surface selection', () => {
    render(<Designer />);
    fireEvent.click(screen.getByText('引擎盖'));
    expect(screen.getByText('正在编辑: 引擎盖')).toBeInTheDocument();
  });
});
```

### API测试
```javascript
// server/__tests__/wraps.test.js
const request = require('supertest');
const app = require('../index');

describe('Wraps API', () => {
  test('POST /api/wraps creates new wrap', async () => {
    const response = await request(app)
      .post('/api/wraps')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Test Wrap',
        carModel: 'model-3'
      });
    
    expect(response.status).toBe(201);
    expect(response.body.wrap.name).toBe('Test Wrap');
  });
});
```

## 🚀 部署指南

### Docker部署
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# 复制package.json文件
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# 安装依赖
RUN npm ci --only=production
RUN cd server && npm ci --only=production
RUN cd client && npm ci --only=production

# 复制源代码
COPY . .

# 构建前端
RUN cd client && npm run build

EXPOSE 5000

CMD ["npm", "start"]
```

### 环境变量配置
```bash
# 生产环境变量
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://mongo:27017/tesla-wrap-ui
JWT_SECRET=your-production-secret
UPLOAD_DIR=/app/uploads
REDIS_URL=redis://redis:6379
```

## 📊 性能优化

### 前端优化
1. **代码分割**: 使用React.lazy()进行路由级别的代码分割
2. **图片优化**: 使用WebP格式，实现懒加载
3. **缓存策略**: 实现Service Worker缓存
4. **Bundle分析**: 使用webpack-bundle-analyzer

### 后端优化
1. **数据库索引**: 为常用查询字段添加索引
2. **缓存层**: 使用Redis缓存热点数据
3. **CDN**: 静态资源使用CDN分发
4. **压缩**: 启用gzip压缩

## 🔒 安全考虑

### 认证安全
- JWT token过期时间设置
- 刷新token机制
- 密码强度验证
- 防暴力破解

### 文件上传安全
- 文件类型验证
- 文件大小限制
- 病毒扫描
- 存储隔离

### API安全
- 速率限制
- 输入验证
- SQL注入防护
- XSS防护

## 📈 监控和日志

### 应用监控
```javascript
// server/middleware/monitoring.js
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

const requestLogger = (req, res, next) => {
  logger.info({
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
};
```

### 错误追踪
```javascript
// 集成Sentry进行错误追踪
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});

app.use(Sentry.Handlers.errorHandler());
```

## 🤝 贡献指南

### 代码规范
- 使用ESLint和Prettier
- 遵循Conventional Commits规范
- 编写单元测试
- 更新文档

### 提交流程
1. Fork项目
2. 创建功能分支
3. 编写代码和测试
4. 提交Pull Request
5. 代码审查
6. 合并到主分支

## 📚 学习资源

### 技术文档
- [React官方文档](https://reactjs.org/)
- [Three.js文档](https://threejs.org/docs/)
- [Fabric.js教程](http://fabricjs.com/docs/)
- [MongoDB文档](https://docs.mongodb.com/)

### 设计资源
- [Tesla设计语言](https://www.tesla.com/design)
- [Material Design](https://material.io/design)
- [Figma设计文件](https://figma.com)

希望这个开发指南能帮助你更好地理解和开发TeslaWrapUI项目！