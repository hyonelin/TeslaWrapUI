const express = require('express');
const path = require('path');
const fs = require('fs').promises;

const router = express.Router();

// 获取可用的车型列表
router.get('/', async (req, res) => {
  try {
    const carModels = [
      {
        id: 'model-s',
        name: 'Model S',
        description: '豪华轿车',
        surfaces: [
          { name: 'hood', displayName: '引擎盖', category: 'front' },
          { name: 'roof', displayName: '车顶', category: 'top' },
          { name: 'trunk', displayName: '后备箱', category: 'rear' },
          { name: 'door-front-left', displayName: '前左门', category: 'side' },
          { name: 'door-front-right', displayName: '前右门', category: 'side' },
          { name: 'door-rear-left', displayName: '后左门', category: 'side' },
          { name: 'door-rear-right', displayName: '后右门', category: 'side' },
          { name: 'fender-front-left', displayName: '前左翼子板', category: 'side' },
          { name: 'fender-front-right', displayName: '前右翼子板', category: 'side' },
          { name: 'fender-rear-left', displayName: '后左翼子板', category: 'side' },
          { name: 'fender-rear-right', displayName: '后右翼子板', category: 'side' }
        ]
      },
      {
        id: 'model-3',
        name: 'Model 3',
        description: '中型轿车',
        surfaces: [
          { name: 'hood', displayName: '引擎盖', category: 'front' },
          { name: 'roof', displayName: '车顶', category: 'top' },
          { name: 'trunk', displayName: '后备箱', category: 'rear' },
          { name: 'door-front-left', displayName: '前左门', category: 'side' },
          { name: 'door-front-right', displayName: '前右门', category: 'side' },
          { name: 'door-rear-left', displayName: '后左门', category: 'side' },
          { name: 'door-rear-right', displayName: '后右门', category: 'side' },
          { name: 'fender-front-left', displayName: '前左翼子板', category: 'side' },
          { name: 'fender-front-right', displayName: '前右翼子板', category: 'side' },
          { name: 'fender-rear-left', displayName: '后左翼子板', category: 'side' },
          { name: 'fender-rear-right', displayName: '后右翼子板', category: 'side' }
        ]
      },
      {
        id: 'model-x',
        name: 'Model X',
        description: 'SUV',
        surfaces: [
          { name: 'hood', displayName: '引擎盖', category: 'front' },
          { name: 'roof', displayName: '车顶', category: 'top' },
          { name: 'liftgate', displayName: '后门', category: 'rear' },
          { name: 'door-front-left', displayName: '前左门', category: 'side' },
          { name: 'door-front-right', displayName: '前右门', category: 'side' },
          { name: 'door-falcon-left', displayName: '鹰翼门左', category: 'side' },
          { name: 'door-falcon-right', displayName: '鹰翼门右', category: 'side' },
          { name: 'fender-front-left', displayName: '前左翼子板', category: 'side' },
          { name: 'fender-front-right', displayName: '前右翼子板', category: 'side' },
          { name: 'fender-rear-left', displayName: '后左翼子板', category: 'side' },
          { name: 'fender-rear-right', displayName: '后右翼子板', category: 'side' }
        ]
      },
      {
        id: 'model-y',
        name: 'Model Y',
        description: '紧凑型SUV',
        surfaces: [
          { name: 'hood', displayName: '引擎盖', category: 'front' },
          { name: 'roof', displayName: '车顶', category: 'top' },
          { name: 'liftgate', displayName: '后门', category: 'rear' },
          { name: 'door-front-left', displayName: '前左门', category: 'side' },
          { name: 'door-front-right', displayName: '前右门', category: 'side' },
          { name: 'door-rear-left', displayName: '后左门', category: 'side' },
          { name: 'door-rear-right', displayName: '后右门', category: 'side' },
          { name: 'fender-front-left', displayName: '前左翼子板', category: 'side' },
          { name: 'fender-front-right', displayName: '前右翼子板', category: 'side' },
          { name: 'fender-rear-left', displayName: '后左翼子板', category: 'side' },
          { name: 'fender-rear-right', displayName: '后右翼子板', category: 'side' }
        ]
      },
      {
        id: 'cybertruck',
        name: 'Cybertruck',
        description: '电动皮卡',
        surfaces: [
          { name: 'hood', displayName: '引擎盖', category: 'front' },
          { name: 'roof', displayName: '车顶', category: 'top' },
          { name: 'tailgate', displayName: '尾门', category: 'rear' },
          { name: 'door-front-left', displayName: '前左门', category: 'side' },
          { name: 'door-front-right', displayName: '前右门', category: 'side' },
          { name: 'door-rear-left', displayName: '后左门', category: 'side' },
          { name: 'door-rear-right', displayName: '后右门', category: 'side' },
          { name: 'bed-left', displayName: '货箱左侧', category: 'side' },
          { name: 'bed-right', displayName: '货箱右侧', category: 'side' },
          { name: 'bed-front', displayName: '货箱前挡板', category: 'rear' }
        ]
      }
    ];

    res.json(carModels);
  } catch (error) {
    console.error('获取车型列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取特定车型的详细信息
router.get('/:modelId', async (req, res) => {
  try {
    const { modelId } = req.params;
    
    // 这里可以从数据库或配置文件中获取车型信息
    // 暂时使用硬编码的数据
    const modelData = {
      'model-s': {
        id: 'model-s',
        name: 'Model S',
        description: '豪华轿车',
        dimensions: {
          length: 4970,
          width: 1964,
          height: 1445
        },
        modelFile: '/models/model-s.glb',
        textureMapping: {
          'hood': { uv: [0.2, 0.3, 0.6, 0.5] },
          'roof': { uv: [0.25, 0.1, 0.5, 0.25] },
          // 更多UV映射...
        }
      },
      'model-3': {
        id: 'model-3',
        name: 'Model 3',
        description: '中型轿车',
        dimensions: {
          length: 4694,
          width: 1849,
          height: 1443
        },
        modelFile: '/models/model-3.glb',
        textureMapping: {
          'hood': { uv: [0.2, 0.3, 0.6, 0.5] },
          'roof': { uv: [0.25, 0.1, 0.5, 0.25] },
          // 更多UV映射...
        }
      }
      // 其他车型...
    };

    const model = modelData[modelId];
    if (!model) {
      return res.status(404).json({ message: '车型不存在' });
    }

    res.json(model);
  } catch (error) {
    console.error('获取车型详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取车型的3D模型文件信息
router.get('/:modelId/model-info', async (req, res) => {
  try {
    const { modelId } = req.params;
    
    const modelPath = path.join(__dirname, '../models', `${modelId}.glb`);
    
    try {
      const stats = await fs.stat(modelPath);
      res.json({
        exists: true,
        size: stats.size,
        url: `/models/${modelId}.glb`,
        lastModified: stats.mtime
      });
    } catch (err) {
      res.json({
        exists: false,
        message: '3D模型文件不存在'
      });
    }
  } catch (error) {
    console.error('获取模型文件信息错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;