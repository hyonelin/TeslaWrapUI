const express = require('express');
const Wrap = require('../models/Wrap');
const User = require('../models/User');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// 获取待审核的模板
router.get('/templates/pending', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const pendingTemplates = await Wrap.find({
      isTemplate: true,
      approvalStatus: 'pending'
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .populate('creator', 'username email avatar');

    const total = await Wrap.countDocuments({
      isTemplate: true,
      approvalStatus: 'pending'
    });

    res.json({
      templates: pendingTemplates,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        count: total
      }
    });
  } catch (error) {
    console.error('获取待审核模板错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 审核模板
router.put('/templates/:templateId/review', adminAuth, async (req, res) => {
  try {
    const { templateId } = req.params;
    const { action, reason } = req.body; // action: 'approve' | 'reject'

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: '无效的审核操作' });
    }

    const template = await Wrap.findOne({
      _id: templateId,
      isTemplate: true,
      approvalStatus: 'pending'
    });

    if (!template) {
      return res.status(404).json({ message: '待审核模板不存在' });
    }

    if (action === 'approve') {
      template.approvalStatus = 'approved';
      template.isPublic = true;
      template.approvedBy = req.userId;
      template.approvedAt = new Date();
    } else {
      template.approvalStatus = 'rejected';
      template.isPublic = false;
      // 可以添加拒绝原因字段
      if (reason) {
        template.rejectionReason = reason;
      }
    }

    await template.save();

    res.json({
      message: action === 'approve' ? '模板审核通过' : '模板已拒绝',
      template
    });
  } catch (error) {
    console.error('审核模板错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取系统统计信息
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const [
      totalUsers,
      totalWraps,
      totalTemplates,
      pendingTemplates,
      approvedTemplates,
      rejectedTemplates
    ] = await Promise.all([
      User.countDocuments(),
      Wrap.countDocuments(),
      Wrap.countDocuments({ isTemplate: true }),
      Wrap.countDocuments({ isTemplate: true, approvalStatus: 'pending' }),
      Wrap.countDocuments({ isTemplate: true, approvalStatus: 'approved' }),
      Wrap.countDocuments({ isTemplate: true, approvalStatus: 'rejected' })
    ]);

    // 获取最近7天的用户注册统计
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    const recentWraps = await Wrap.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // 获取车型分布统计
    const carModelStats = await Wrap.aggregate([
      { $group: { _id: '$carModel', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      overview: {
        totalUsers,
        totalWraps,
        totalTemplates,
        recentUsers,
        recentWraps
      },
      templates: {
        pending: pendingTemplates,
        approved: approvedTemplates,
        rejected: rejectedTemplates
      },
      carModelStats
    });
  } catch (error) {
    console.error('获取统计信息错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取用户列表
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-password');

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        count: total
      }
    });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新用户角色
router.put('/users/:userId/role', adminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: '无效的用户角色' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    user.role = role;
    await user.save();

    res.json({
      message: '用户角色更新成功',
      user
    });
  } catch (error) {
    console.error('更新用户角色错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;