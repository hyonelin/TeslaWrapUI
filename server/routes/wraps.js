const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const Joi = require('joi');
const Wrap = require('../models/Wrap');
const { auth } = require('../middleware/auth');
const { addWatermark } = require('../utils/imageProcessor');

const router = express.Router();

// 配置multer用于文件上传
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/wraps');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `wrap-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB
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

// Wrap创建验证规则
const createWrapSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(500).optional(),
  carModel: Joi.string().valid('model-s', 'model-3', 'model-x', 'model-y', 'cybertruck').required()
});

// 创建新的wrap（无需登录，但保存需要登录）
router.post('/', async (req, res) => {
  try {
    const { error } = createWrapSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const wrap = new Wrap({
      ...req.body,
      creator: req.userId || null, // 允许匿名创建
      surfaces: [],
      isTemporary: !req.userId // 标记为临时设计
    });

    await wrap.save();
    await wrap.populate('creator', 'username email');

    res.status(201).json({
      message: 'Wrap创建成功',
      wrap
    });
  } catch (error) {
    console.error('创建wrap错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 上传表面图片（保存到服务器需要登录）
router.post('/:wrapId/surfaces', upload.single('image'), async (req, res) => {
  try {
    const { wrapId } = req.params;
    const { surfaceName, position, scale, rotation, opacity } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: '请上传图片文件' });
    }

    const wrap = await Wrap.findOne({ _id: wrapId, creator: req.userId });
    if (!wrap) {
      return res.status(404).json({ message: 'Wrap不存在或无权限' });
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

    const imageUrl = `/uploads/wraps/processed-${req.file.filename}`;

    // 更新或添加表面
    const existingSurfaceIndex = wrap.surfaces.findIndex(s => s.name === surfaceName);
    const surfaceData = {
      name: surfaceName,
      imageUrl,
      position: position ? JSON.parse(position) : { x: 0, y: 0 },
      scale: scale ? JSON.parse(scale) : { x: 1, y: 1 },
      rotation: rotation ? parseFloat(rotation) : 0,
      opacity: opacity ? parseFloat(opacity) : 1
    };

    if (existingSurfaceIndex >= 0) {
      wrap.surfaces[existingSurfaceIndex] = surfaceData;
    } else {
      wrap.surfaces.push(surfaceData);
    }

    await wrap.save();

    res.json({
      message: '表面图片上传成功',
      surface: surfaceData
    });
  } catch (error) {
    console.error('上传表面图片错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取用户的wraps
router.get('/my', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const wraps = await Wrap.find({ creator: req.userId })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('creator', 'username email');

    const total = await Wrap.countDocuments({ creator: req.userId });

    res.json({
      wraps,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        count: total
      }
    });
  } catch (error) {
    console.error('获取用户wraps错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取单个wrap详情
router.get('/:wrapId', async (req, res) => {
  try {
    const { wrapId } = req.params;
    
    const wrap = await Wrap.findById(wrapId)
      .populate('creator', 'username email avatar');

    if (!wrap) {
      return res.status(404).json({ message: 'Wrap不存在' });
    }

    // 如果不是公开的wrap，只有创建者可以查看
    if (!wrap.isPublic && (!req.userId || wrap.creator._id.toString() !== req.userId.toString())) {
      return res.status(403).json({ message: '无权限查看此Wrap' });
    }

    // 增加浏览次数
    wrap.views += 1;
    await wrap.save();

    res.json(wrap);
  } catch (error) {
    console.error('获取wrap详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新wrap
router.put('/:wrapId', auth, async (req, res) => {
  try {
    const { wrapId } = req.params;
    const updates = req.body;

    const wrap = await Wrap.findOne({ _id: wrapId, creator: req.userId });
    if (!wrap) {
      return res.status(404).json({ message: 'Wrap不存在或无权限' });
    }

    // 只允许更新特定字段
    const allowedUpdates = ['name', 'description', 'isPublic', 'tags'];
    const updateData = {};
    
    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        updateData[field] = updates[field];
      }
    });

    Object.assign(wrap, updateData);
    await wrap.save();

    res.json({
      message: 'Wrap更新成功',
      wrap
    });
  } catch (error) {
    console.error('更新wrap错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除wrap
router.delete('/:wrapId', auth, async (req, res) => {
  try {
    const { wrapId } = req.params;

    const wrap = await Wrap.findOne({ _id: wrapId, creator: req.userId });
    if (!wrap) {
      return res.status(404).json({ message: 'Wrap不存在或无权限' });
    }

    // 删除相关的图片文件
    for (const surface of wrap.surfaces) {
      try {
        const imagePath = path.join(__dirname, '../', surface.imageUrl);
        await fs.unlink(imagePath);
      } catch (err) {
        console.warn('删除图片文件失败:', err.message);
      }
    }

    await Wrap.findByIdAndDelete(wrapId);

    res.json({ message: 'Wrap删除成功' });
  } catch (error) {
    console.error('删除wrap错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;