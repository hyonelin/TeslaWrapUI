const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// 内存存储，用于临时设计（不保存到数据库）
const tempDesigns = new Map();

// 配置multer用于临时文件上传
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/temp');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `temp-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('只允许上传图片文件 (JPEG, PNG, WebP)'));
    }
  }
});

// 创建临时设计
router.post('/designs', (req, res) => {
  try {
    const { name, carModel, description } = req.body;
    
    const designId = uuidv4();
    const design = {
      id: designId,
      name: name || '未命名设计',
      carModel: carModel || 'model-3',
      description: description || '',
      surfaces: [],
      createdAt: new Date(),
      isTemporary: true
    };

    tempDesigns.set(designId, design);

    res.status(201).json({
      message: '临时设计创建成功',
      design
    });
  } catch (error) {
    console.error('创建临时设计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取临时设计
router.get('/designs/:designId', (req, res) => {
  try {
    const { designId } = req.params;
    const design = tempDesigns.get(designId);

    if (!design) {
      return res.status(404).json({ message: '设计不存在' });
    }

    res.json(design);
  } catch (error) {
    console.error('获取临时设计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 上传表面图片到临时设计
router.post('/designs/:designId/surfaces', upload.single('image'), async (req, res) => {
  try {
    const { designId } = req.params;
    const { surfaceName, position, scale, rotation, opacity } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: '请上传图片文件' });
    }

    const design = tempDesigns.get(designId);
    if (!design) {
      return res.status(404).json({ message: '设计不存在' });
    }

    // 处理图片
    const processedImagePath = path.join(
      path.dirname(req.file.path),
      `processed-${req.file.filename}`
    );

    await sharp(req.file.path)
      .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 90 })
      .toFile(processedImagePath);

    // 删除原始文件
    await fs.unlink(req.file.path);

    const imageUrl = `/uploads/temp/processed-${req.file.filename}`;

    // 更新或添加表面
    const existingSurfaceIndex = design.surfaces.findIndex(s => s.name === surfaceName);
    const surfaceData = {
      name: surfaceName,
      imageUrl,
      position: position ? JSON.parse(position) : { x: 0, y: 0 },
      scale: scale ? JSON.parse(scale) : { x: 1, y: 1 },
      rotation: rotation ? parseFloat(rotation) : 0,
      opacity: opacity ? parseFloat(opacity) : 1
    };

    if (existingSurfaceIndex >= 0) {
      design.surfaces[existingSurfaceIndex] = surfaceData;
    } else {
      design.surfaces.push(surfaceData);
    }

    design.updatedAt = new Date();
    tempDesigns.set(designId, design);

    res.json({
      message: '表面图片上传成功',
      surface: surfaceData,
      design
    });
  } catch (error) {
    console.error('上传表面图片错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新临时设计
router.put('/designs/:designId', (req, res) => {
  try {
    const { designId } = req.params;
    const updates = req.body;

    const design = tempDesigns.get(designId);
    if (!design) {
      return res.status(404).json({ message: '设计不存在' });
    }

    // 只允许更新特定字段
    const allowedUpdates = ['name', 'description'];
    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        design[field] = updates[field];
      }
    });

    design.updatedAt = new Date();
    tempDesigns.set(designId, design);

    res.json({
      message: '设计更新成功',
      design
    });
  } catch (error) {
    console.error('更新临时设计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 保存临时设计到数据库（需要登录）
router.post('/designs/:designId/save', async (req, res) => {
  try {
    const { designId } = req.params;
    const design = tempDesigns.get(designId);

    if (!design) {
      return res.status(404).json({ message: '设计不存在' });
    }

    // 检查用户是否登录
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ 
        message: '保存设计需要登录',
        requireLogin: true 
      });
    }

    // 这里需要验证token并保存到数据库
    // 实际实现时需要导入相关模块
    res.json({
      message: '需要登录后保存',
      requireLogin: true,
      design
    });
  } catch (error) {
    console.error('保存设计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除临时设计
router.delete('/designs/:designId', async (req, res) => {
  try {
    const { designId } = req.params;
    const design = tempDesigns.get(designId);

    if (!design) {
      return res.status(404).json({ message: '设计不存在' });
    }

    // 删除相关的图片文件
    for (const surface of design.surfaces) {
      try {
        const imagePath = path.join(__dirname, '../', surface.imageUrl);
        await fs.unlink(imagePath);
      } catch (err) {
        console.warn('删除图片文件失败:', err.message);
      }
    }

    tempDesigns.delete(designId);

    res.json({ message: '设计删除成功' });
  } catch (error) {
    console.error('删除临时设计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 清理过期的临时设计（定期任务）
const cleanupExpiredDesigns = () => {
  const now = new Date();
  const expireTime = 24 * 60 * 60 * 1000; // 24小时

  for (const [designId, design] of tempDesigns.entries()) {
    if (now - design.createdAt > expireTime) {
      // 删除相关文件
      design.surfaces.forEach(async (surface) => {
        try {
          const imagePath = path.join(__dirname, '../', surface.imageUrl);
          await fs.unlink(imagePath);
        } catch (err) {
          console.warn('删除过期图片文件失败:', err.message);
        }
      });
      
      tempDesigns.delete(designId);
      console.log(`清理过期临时设计: ${designId}`);
    }
  }
};

// 每小时清理一次过期设计
setInterval(cleanupExpiredDesigns, 60 * 60 * 1000);

module.exports = router;