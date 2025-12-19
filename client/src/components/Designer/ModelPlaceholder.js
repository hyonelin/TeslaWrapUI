import React from 'react';
import styled from 'styled-components';

const PlaceholderContainer = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
  color: #cccccc;
  text-align: center;
  padding: 40px;
`;

const CarIcon = styled.div`
  font-size: 6rem;
  margin-bottom: 24px;
  opacity: 0.6;
`;

const Title = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 16px;
  color: #ffffff;
`;

const Description = styled.p`
  font-size: 1rem;
  line-height: 1.6;
  max-width: 400px;
  margin-bottom: 24px;
`;

const InfoBox = styled.div`
  background: rgba(26, 26, 26, 0.8);
  border: 1px solid #333;
  border-radius: 12px;
  padding: 20px;
  max-width: 500px;
  
  h4 {
    color: #ff0000;
    margin-bottom: 12px;
    font-size: 1.1rem;
  }
  
  ul {
    list-style: none;
    padding: 0;
    
    li {
      padding: 4px 0;
      font-size: 14px;
      
      &:before {
        content: "• ";
        color: #ff0000;
        margin-right: 8px;
      }
    }
  }
`;

const ModelPlaceholder = ({ carModel }) => {
  const getCarIcon = (model) => {
    switch (model) {
      case 'model-s': return '🚗';
      case 'model-3': return '🚙';
      case 'model-x': return '🚐';
      case 'model-y': return '🚙';
      case 'cybertruck': return '🛻';
      default: return '🚗';
    }
  };

  const getCarName = (model) => {
    switch (model) {
      case 'model-s': return 'Tesla Model S';
      case 'model-3': return 'Tesla Model 3';
      case 'model-x': return 'Tesla Model X';
      case 'model-y': return 'Tesla Model Y';
      case 'cybertruck': return 'Tesla Cybertruck';
      default: return 'Tesla Vehicle';
    }
  };

  return (
    <PlaceholderContainer>
      <CarIcon>{getCarIcon(carModel)}</CarIcon>
      <Title>{getCarName(carModel)} 3D预览</Title>
      <Description>
        3D模型文件正在加载中，或者需要从Tesla官方仓库获取模型文件。
        在此期间，你可以继续设计各个表面的贴膜。
      </Description>
      
      <InfoBox>
        <h4>如何获取3D模型文件：</h4>
        <ul>
          <li>访问 Tesla Custom Wraps 官方仓库</li>
          <li>下载对应车型的 .glb 或 .gltf 文件</li>
          <li>将文件放置在 server/models/ 目录下</li>
          <li>重新启动服务器即可看到3D预览</li>
        </ul>
      </InfoBox>
    </PlaceholderContainer>
  );
};

export default ModelPlaceholder;