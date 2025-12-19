const express = require('express');
const Wrap = require('../models/Wrap');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// 获取模板库 - 分类获取
router.get('/', async (req, res) => {
  try {
    const { category, carModel, page = 1, limit = 12, search } = req.query;
    const skip = (page - 1) * limit;

    // 构建查询条件
    const query = {
      isTemplate: true,
      approvalStatus: 'approved'
    };

    if (category && category !== 'all') {
      query.templateCategory = category;
    }

    if (carModel && carModel !== 'all') {
      query.carModel = carModel;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const templates = await Wrap.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('creator', 'username avatar')
      .select('-surfaces.imageUrl'); // 不返回完整的表面图片URL，节省带宽

    const total = await Wrap.countDocuments(query);

    // 获取分类统计
    const categoryStats = await Wrap.aggregate([
      { $match: { isTemplate: true, approvalStatus: 'approved' } },
      { $group: { _id: '$templateCategory', count: { $sum: 1 } } }
    ]);

    res.json({
      templates,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        count: total
      },
      categoryStats: categoryStats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    });
  } catch (error) {
    console.error('获取模板库错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取单个模板详情
router.get('/:templateId', async (req, res) => {
  try {
    const { templateId } = req.params;
    
    const template = await Wrap.findOne({
      _id: templateId,
      isTemplate: true,
      approvalStatus: 'approved'
    }).populate('creator', 'username avatar email');

    if (!template) {
      return res.status(404).json({ message: '模板不存在' });
    }

    // 增加浏览次数
    template.views += 1;
    await template.save();

    res.json(template);
  } catch (error) {
    console.error('获取模板详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 用户提交模板申请
router.post('/submit', auth, async (req, res) => {
  try {
    const { wrapId, category = 'user-uploaded' } = req.body;

    const wrap = await Wrap.findOne({ _id: wrapId, creator: req.userId });
    if (!wrap) {
      return res.status(404).json({ message: 'Wrap不存在或无权限' });
    }

    if (wrap.surfaces.length === 0) {
      return res.status(400).json({ message: '请先完成设计再提交模板' });
    }

    // 更新wrap为模板申请状态
    wrap.isTemplate = true;
    wrap.templateCategory = category;
    wrap.approvalStatus = 'pending';
    wrap.isPublic = false; // 审核通过后才公开

    await wrap.save();

    res.json({
      message: '模板提交成功，等待审核',
      wrap
    });
  } catch (error) {
    console.error('提交模板错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 点赞模板
router.post('/:templateId/like', auth, async (req, res) => {
  try {
    const { templateId } = req.params;
    
    const template = await Wrap.findOne({
      _id: templateId,
      isTemplate: true,
      approvalStatus: 'approved'
    });

    if (!template) {
      return res.status(404).json({ message: '模板不存在' });
    }

    const isLiked = template.likes.includes(req.userId);
    
    if (isLiked) {
      // 取消点赞
      template.likes = template.likes.filter(id => id.toString() !== req.userId.toString());
    } else {
      // 点赞
      template.likes.push(req.userId);
    }

    await template.save();

    res.json({
      message: isLiked ? '取消点赞成功' : '点赞成功',
      isLiked: !isLiked,
      likesCount: template.likes.length
    });
  } catch (error) {
    console.error('点赞操作错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 下载模板（增加下载计数）
router.post('/:templateId/download', async (req, res) => {
  try {
    const { templateId } = req.params;
    
    const template = await Wrap.findOne({
      _id: templateId,
      isTemplate: true,
      approvalStatus: 'approved'
    });

    if (!template) {
      return res.status(404).json({ message: '模板不存在' });
    }

    // 增加下载次数
    template.downloads += 1;
    await template.save();

    res.json({
      message: '下载成功',
      template: {
        _id: template._id,
        name: template.name,
        surfaces: template.surfaces,
        carModel: template.carModel
      }
    });
  } catch (error) {
    console.error('下载模板错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取热门模板
router.get('/featured/popular', async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const popularTemplates = await Wrap.find({
      isTemplate: true,
      approvalStatus: 'approved'
    })
    .sort({ 
      likes: -1, 
      downloads: -1, 
      views: -1 
    })
    .limit(parseInt(limit))
    .populate('creator', 'username avatar')
    .select('name description carModel likes downloads views renderedImages creator createdAt');

    res.json(popularTemplates);
  } catch (error) {
    console.error('获取热门模板错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;