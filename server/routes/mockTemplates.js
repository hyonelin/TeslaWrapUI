const express = require('express');
const router = express.Router();

// 模拟模板数据
const mockTemplates = [
  {
    _id: '1',
    name: '经典红色条纹',
    description: '经典的红色赛车条纹设计，适合Model 3',
    carModel: 'model-3',
    templateCategory: 'official',
    creator: { username: '官方设计师', avatar: null },
    likes: [1, 2, 3],
    downloads: 156,
    views: 1024,
    createdAt: new Date('2024-01-15'),
    tags: ['经典', '赛车', '红色']
  },
  {
    _id: '2',
    name: '碳纤维纹理',
    description: '高端碳纤维纹理效果，提升车辆运动感',
    carModel: 'model-s',
    templateCategory: 'site-created',
    creator: { username: 'TeslaWrapUI', avatar: null },
    likes: [1, 2],
    downloads: 89,
    views: 567,
    createdAt: new Date('2024-02-01'),
    tags: ['碳纤维', '运动', '高端']
  },
  {
    _id: '3',
    name: '渐变蓝色',
    description: '优雅的蓝色渐变设计，适合商务场合',
    carModel: 'model-x',
    templateCategory: 'user-uploaded',
    creator: { username: '设计爱好者', avatar: null },
    likes: [1],
    downloads: 45,
    views: 234,
    createdAt: new Date('2024-02-10'),
    tags: ['渐变', '蓝色', '商务']
  },
  {
    _id: '4',
    name: '几何图案',
    description: '现代几何图案设计，彰显个性',
    carModel: 'model-y',
    templateCategory: 'user-uploaded',
    creator: { username: '几何大师', avatar: null },
    likes: [1, 2, 3, 4],
    downloads: 78,
    views: 445,
    createdAt: new Date('2024-02-15'),
    tags: ['几何', '现代', '个性']
  },
  {
    _id: '5',
    name: 'Cybertruck风格',
    description: '未来科技感设计，专为Cybertruck打造',
    carModel: 'cybertruck',
    templateCategory: 'official',
    creator: { username: '官方设计师', avatar: null },
    likes: [1, 2, 3, 4, 5],
    downloads: 203,
    views: 1567,
    createdAt: new Date('2024-02-20'),
    tags: ['科技', '未来', 'cybertruck']
  },
  {
    _id: '6',
    name: '简约白色',
    description: '简约纯净的白色设计，经典永不过时',
    carModel: 'model-3',
    templateCategory: 'site-created',
    creator: { username: 'TeslaWrapUI', avatar: null },
    likes: [1, 2],
    downloads: 134,
    views: 789,
    createdAt: new Date('2024-02-25'),
    tags: ['简约', '白色', '经典']
  }
];

// 获取模板库
router.get('/', (req, res) => {
  try {
    const { category, carModel, page = 1, limit = 12, search } = req.query;
    
    let filteredTemplates = [...mockTemplates];
    
    // 按分类筛选
    if (category && category !== 'all') {
      filteredTemplates = filteredTemplates.filter(t => t.templateCategory === category);
    }
    
    // 按车型筛选
    if (carModel && carModel !== 'all') {
      filteredTemplates = filteredTemplates.filter(t => t.carModel === carModel);
    }
    
    // 搜索
    if (search) {
      const searchLower = search.toLowerCase();
      filteredTemplates = filteredTemplates.filter(t => 
        t.name.toLowerCase().includes(searchLower) ||
        t.description.toLowerCase().includes(searchLower) ||
        t.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    
    // 分页
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedTemplates = filteredTemplates.slice(startIndex, endIndex);
    
    // 统计分类数量
    const categoryStats = mockTemplates.reduce((acc, template) => {
      acc[template.templateCategory] = (acc[template.templateCategory] || 0) + 1;
      return acc;
    }, {});
    
    res.json({
      templates: paginatedTemplates,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(filteredTemplates.length / limit),
        count: filteredTemplates.length
      },
      categoryStats
    });
  } catch (error) {
    console.error('获取模板库错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取单个模板详情
router.get('/:templateId', (req, res) => {
  try {
    const { templateId } = req.params;
    const template = mockTemplates.find(t => t._id === templateId);
    
    if (!template) {
      return res.status(404).json({ message: '模板不存在' });
    }
    
    // 模拟增加浏览次数
    template.views += 1;
    
    res.json(template);
  } catch (error) {
    console.error('获取模板详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取热门模板
router.get('/featured/popular', (req, res) => {
  try {
    const { limit = 6 } = req.query;
    
    const popularTemplates = mockTemplates
      .sort((a, b) => (b.likes.length + b.downloads + b.views) - (a.likes.length + a.downloads + a.views))
      .slice(0, parseInt(limit))
      .map(template => ({
        _id: template._id,
        name: template.name,
        description: template.description,
        carModel: template.carModel,
        likes: template.likes,
        downloads: template.downloads,
        views: template.views,
        creator: template.creator,
        createdAt: template.createdAt
      }));
    
    res.json(popularTemplates);
  } catch (error) {
    console.error('获取热门模板错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;