const sharp = require('sharp');
const path = require('path');

/**
 * 为图片添加TeslaWrapUI水印
 * @param {string} inputPath - 输入图片路径
 * @param {string} outputPath - 输出图片路径
 * @param {string} position - 水印位置 ('bottom-right', 'bottom-left', etc.)
 */
async function addWatermark(inputPath, outputPath, position = 'bottom-right') {
  try {
    // 获取原图信息
    const image = sharp(inputPath);
    const metadata = await image.metadata();
    
    // 创建水印
    const watermarkSize = Math.min(metadata.width, metadata.height) * 0.08; // 水印大小为图片最小边的8%
    const watermark = await createWatermarkSVG(watermarkSize);
    
    // 计算水印位置
    const margin = 20;
    let left, top;
    
    switch (position) {
      case 'bottom-right':
        left = metadata.width - watermarkSize - margin;
        top = metadata.height - watermarkSize - margin;
        break;
      case 'bottom-left':
        left = margin;
        top = metadata.height - watermarkSize - margin;
        break;
      case 'top-right':
        left = metadata.width - watermarkSize - margin;
        top = margin;
        break;
      case 'top-left':
        left = margin;
        top = margin;
        break;
      default:
        left = metadata.width - watermarkSize - margin;
        top = metadata.height - watermarkSize - margin;
    }
    
    // 应用水印
    await image
      .composite([{
        input: watermark,
        left: Math.round(left),
        top: Math.round(top),
        blend: 'over'
      }])
      .toFile(outputPath);
      
    return outputPath;
  } catch (error) {
    console.error('添加水印失败:', error);
    throw error;
  }
}

/**
 * 创建TeslaWrapUI水印SVG
 * @param {number} size - 水印大小
 */
async function createWatermarkSVG(size) {
  const svgContent = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#ff0000;stop-opacity:0.6" />
          <stop offset="100%" style="stop-color:#ffffff;stop-opacity:0.6" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grad)" rx="${size * 0.1}" />
      <text x="50%" y="30%" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="${size * 0.12}" font-weight="bold" fill="white">Tesla</text>
      <text x="50%" y="50%" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="${size * 0.1}" font-weight="bold" fill="white">Wrap</text>
      <text x="50%" y="70%" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="${size * 0.08}" fill="white">UI</text>
    </svg>
  `;
  
  return Buffer.from(svgContent);
}

/**
 * 渲染3D车辆模型（占位符实现）
 * 实际的3D渲染在前端使用Three.js完成
 * @param {string} carModel - 车型
 * @param {Array} surfaces - 表面贴图数据
 * @param {string} angle - 渲染角度
 */
async function render3DModel(carModel, surfaces, angle = 'front') {
  // 3D渲染在前端完成，这里返回占位符信息
  return {
    message: '3D渲染在前端完成',
    carModel,
    surfaces: surfaces.length,
    angle,
    timestamp: new Date().toISOString()
  };
}



module.exports = {
  addWatermark,
  render3DModel
};