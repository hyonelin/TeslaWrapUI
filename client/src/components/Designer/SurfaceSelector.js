import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const Container = styled.div`
  padding: 20px;
  background: #1a1a1a;
  border-right: 1px solid #333;
  height: 100%;
  overflow-y: auto;
`;

const Section = styled.div`
  margin-bottom: 32px;
`;

const SectionTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #333;
`;

const CarModelGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 24px;
`;

const ModelButton = styled.button`
  padding: 12px 8px;
  background: ${props => props.selected ? '#ff0000' : '#333'};
  color: ${props => props.selected ? 'white' : '#cccccc'};
  border: none;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${props => props.selected ? '#cc0000' : '#555'};
  }
`;

const SurfaceGrid = styled.div`
  display: grid;
  gap: 8px;
`;

const SurfaceCategory = styled.div`
  margin-bottom: 16px;
`;

const CategoryTitle = styled.h4`
  font-size: 0.9rem;
  color: #ff0000;
  margin-bottom: 8px;
  font-weight: 600;
`;

const SurfaceItem = styled(motion.div)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: ${props => props.active ? '#333' : '#222'};
  border: 1px solid ${props => props.active ? '#ff0000' : '#333'};
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #555;
    background: #333;
  }
`;

const SurfaceInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const SurfaceIcon = styled.div`
  width: 32px;
  height: 32px;
  background: ${props => props.hasImage ? 
    `url(${props.imageUrl}) center/cover` : 
    'linear-gradient(135deg, #333, #555)'
  };
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #666;
`;

const SurfaceDetails = styled.div`
  flex: 1;
`;

const SurfaceName = styled.div`
  color: #ffffff;
  font-weight: 500;
  font-size: 14px;
`;

const SurfaceStatus = styled.div`
  font-size: 12px;
  color: ${props => props.hasImage ? '#00ff00' : '#666'};
  margin-top: 2px;
`;

const SurfaceActions = styled.div`
  display: flex;
  gap: 4px;
`;

const ActionButton = styled.button`
  width: 24px;
  height: 24px;
  background: transparent;
  border: 1px solid #333;
  border-radius: 4px;
  color: #cccccc;
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #ff0000;
    color: #ff0000;
  }
  
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

const ProgressBar = styled.div`
  margin-top: 16px;
  padding: 12px;
  background: #222;
  border-radius: 8px;
`;

const ProgressLabel = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #cccccc;
  margin-bottom: 8px;
`;

const ProgressTrack = styled.div`
  height: 4px;
  background: #333;
  border-radius: 2px;
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: linear-gradient(90deg, #ff0000, #ff6600);
  width: ${props => props.progress}%;
  transition: width 0.3s ease;
`;

// 车型表面配置
const carSurfaces = {
  'model-s': {
    front: [
      { name: 'hood', displayName: '引擎盖', icon: '🚗' },
      { name: 'bumper-front', displayName: '前保险杠', icon: '🔲' },
      { name: 'grille', displayName: '进气格栅', icon: '▦' }
    ],
    side: [
      { name: 'door-front-left', displayName: '前左门', icon: '🚪' },
      { name: 'door-front-right', displayName: '前右门', icon: '🚪' },
      { name: 'door-rear-left', displayName: '后左门', icon: '🚪' },
      { name: 'door-rear-right', displayName: '后右门', icon: '🚪' },
      { name: 'fender-front-left', displayName: '前左翼子板', icon: '◢' },
      { name: 'fender-front-right', displayName: '前右翼子板', icon: '◣' },
      { name: 'fender-rear-left', displayName: '后左翼子板', icon: '◢' },
      { name: 'fender-rear-right', displayName: '后右翼子板', icon: '◣' }
    ],
    top: [
      { name: 'roof', displayName: '车顶', icon: '⬜' },
      { name: 'sunroof', displayName: '天窗', icon: '◻️' }
    ],
    rear: [
      { name: 'trunk', displayName: '后备箱', icon: '📦' },
      { name: 'bumper-rear', displayName: '后保险杠', icon: '🔲' }
    ]
  },
  'model-3': {
    front: [
      { name: 'hood', displayName: '引擎盖', icon: '🚗' },
      { name: 'bumper-front', displayName: '前保险杠', icon: '🔲' }
    ],
    side: [
      { name: 'door-front-left', displayName: '前左门', icon: '🚪' },
      { name: 'door-front-right', displayName: '前右门', icon: '🚪' },
      { name: 'door-rear-left', displayName: '后左门', icon: '🚪' },
      { name: 'door-rear-right', displayName: '后右门', icon: '🚪' },
      { name: 'fender-front-left', displayName: '前左翼子板', icon: '◢' },
      { name: 'fender-front-right', displayName: '前右翼子板', icon: '◣' }
    ],
    top: [
      { name: 'roof', displayName: '车顶', icon: '⬜' }
    ],
    rear: [
      { name: 'trunk', displayName: '后备箱', icon: '📦' },
      { name: 'bumper-rear', displayName: '后保险杠', icon: '🔲' }
    ]
  },
  'model-x': {
    front: [
      { name: 'hood', displayName: '引擎盖', icon: '🚗' },
      { name: 'bumper-front', displayName: '前保险杠', icon: '🔲' },
      { name: 'grille', displayName: '进气格栅', icon: '▦' }
    ],
    side: [
      { name: 'door-front-left', displayName: '前左门', icon: '🚪' },
      { name: 'door-front-right', displayName: '前右门', icon: '🚪' },
      { name: 'door-rear-left', displayName: '后左鸥翼门', icon: '🦅' },
      { name: 'door-rear-right', displayName: '后右鸥翼门', icon: '🦅' },
      { name: 'fender-front-left', displayName: '前左翼子板', icon: '◢' },
      { name: 'fender-front-right', displayName: '前右翼子板', icon: '◣' },
      { name: 'fender-rear-left', displayName: '后左翼子板', icon: '◢' },
      { name: 'fender-rear-right', displayName: '后右翼子板', icon: '◣' }
    ],
    top: [
      { name: 'roof', displayName: '车顶', icon: '⬜' },
      { name: 'sunroof', displayName: '全景天窗', icon: '◻️' }
    ],
    rear: [
      { name: 'trunk', displayName: '后备箱', icon: '📦' },
      { name: 'bumper-rear', displayName: '后保险杠', icon: '🔲' }
    ]
  },
  'model-y': {
    front: [
      { name: 'hood', displayName: '引擎盖', icon: '🚗' },
      { name: 'bumper-front', displayName: '前保险杠', icon: '🔲' }
    ],
    side: [
      { name: 'door-front-left', displayName: '前左门', icon: '🚪' },
      { name: 'door-front-right', displayName: '前右门', icon: '🚪' },
      { name: 'door-rear-left', displayName: '后左门', icon: '🚪' },
      { name: 'door-rear-right', displayName: '后右门', icon: '🚪' },
      { name: 'fender-front-left', displayName: '前左翼子板', icon: '◢' },
      { name: 'fender-front-right', displayName: '前右翼子板', icon: '◣' }
    ],
    top: [
      { name: 'roof', displayName: '车顶', icon: '⬜' },
      { name: 'sunroof', displayName: '全景天窗', icon: '◻️' }
    ],
    rear: [
      { name: 'trunk', displayName: '后备箱', icon: '📦' },
      { name: 'bumper-rear', displayName: '后保险杠', icon: '🔲' }
    ]
  },
  'cybertruck': {
    front: [
      { name: 'hood', displayName: '前舱盖', icon: '🚗' },
      { name: 'bumper-front', displayName: '前保险杠', icon: '🔲' },
      { name: 'windshield', displayName: '前挡风玻璃', icon: '🪟' }
    ],
    side: [
      { name: 'door-front-left', displayName: '前左门', icon: '🚪' },
      { name: 'door-front-right', displayName: '前右门', icon: '🚪' },
      { name: 'door-rear-left', displayName: '后左门', icon: '🚪' },
      { name: 'door-rear-right', displayName: '后右门', icon: '🚪' },
      { name: 'panel-left', displayName: '左侧面板', icon: '▭' },
      { name: 'panel-right', displayName: '右侧面板', icon: '▭' }
    ],
    top: [
      { name: 'roof', displayName: '车顶', icon: '⬜' }
    ],
    rear: [
      { name: 'bed', displayName: '货箱', icon: '📦' },
      { name: 'tailgate', displayName: '尾门', icon: '🚪' },
      { name: 'bumper-rear', displayName: '后保险杠', icon: '🔲' }
    ]
  }
};

const carModels = [
  { id: 'model-s', name: 'Model S' },
  { id: 'model-3', name: 'Model 3' },
  { id: 'model-x', name: 'Model X' },
  { id: 'model-y', name: 'Model Y' },
  { id: 'cybertruck', name: 'Cybertruck' }
];

const SurfaceSelector = ({ 
  selectedCarModel, 
  onCarModelChange, 
  selectedSurface, 
  onSurfaceSelect,
  surfaces = [],
  onSurfaceDelete,
  onSurfaceClear
}) => {
  
  const getSurfaceData = (surfaceName) => {
    return surfaces.find(s => s.name === surfaceName);
  };

  const hasImage = (surfaceName) => {
    const surface = getSurfaceData(surfaceName);
    return surface && surface.imageUrl;
  };

  const getProgress = () => {
    const currentSurfaces = carSurfaces[selectedCarModel] || {};
    const totalSurfaces = Object.values(currentSurfaces).flat().length;
    const completedSurfaces = surfaces.length;
    return totalSurfaces > 0 ? (completedSurfaces / totalSurfaces) * 100 : 0;
  };

  const handleSurfaceClick = (surface) => {
    onSurfaceSelect(surface);
  };

  const handleSurfaceDelete = (surfaceName, e) => {
    e.stopPropagation();
    if (onSurfaceDelete) {
      onSurfaceDelete(surfaceName);
    }
  };

  const handleSurfaceClear = (surfaceName, e) => {
    e.stopPropagation();
    if (onSurfaceClear) {
      onSurfaceClear(surfaceName);
    }
  };

  const currentSurfaces = carSurfaces[selectedCarModel] || {};

  return (
    <Container>
      <Section>
        <SectionTitle>车型选择</SectionTitle>
        <CarModelGrid>
          {carModels.map(model => (
            <ModelButton
              key={model.id}
              selected={selectedCarModel === model.id}
              onClick={() => onCarModelChange(model.id)}
            >
              {model.name}
            </ModelButton>
          ))}
        </CarModelGrid>
      </Section>

      <Section>
        <SectionTitle>设计进度</SectionTitle>
        <ProgressBar>
          <ProgressLabel>
            <span>完成度</span>
            <span>{Math.round(getProgress())}%</span>
          </ProgressLabel>
          <ProgressTrack>
            <ProgressFill progress={getProgress()} />
          </ProgressTrack>
        </ProgressBar>
      </Section>

      <Section>
        <SectionTitle>车身表面</SectionTitle>
        {Object.entries(currentSurfaces).map(([category, surfaceList]) => (
          <SurfaceCategory key={category}>
            <CategoryTitle>
              {category === 'front' ? '前部' :
               category === 'side' ? '侧面' :
               category === 'top' ? '顶部' :
               category === 'rear' ? '后部' : category}
            </CategoryTitle>
            <SurfaceGrid>
              {surfaceList.map(surface => {
                const surfaceData = getSurfaceData(surface.name);
                const isActive = selectedSurface?.name === surface.name;
                const hasImg = hasImage(surface.name);
                
                return (
                  <SurfaceItem
                    key={surface.name}
                    active={isActive}
                    onClick={() => handleSurfaceClick(surface)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <SurfaceInfo>
                      <SurfaceIcon 
                        hasImage={hasImg}
                        imageUrl={surfaceData?.imageUrl}
                      >
                        {hasImg ? '' : surface.icon}
                      </SurfaceIcon>
                      <SurfaceDetails>
                        <SurfaceName>{surface.displayName}</SurfaceName>
                        <SurfaceStatus hasImage={hasImg}>
                          {hasImg ? '已设计' : '未设计'}
                        </SurfaceStatus>
                      </SurfaceDetails>
                    </SurfaceInfo>
                    
                    <SurfaceActions>
                      {hasImg && (
                        <>
                          <ActionButton
                            onClick={(e) => handleSurfaceClear(surface.name, e)}
                            title="清除设计"
                          >
                            🗑️
                          </ActionButton>
                          <ActionButton
                            onClick={(e) => handleSurfaceDelete(surface.name, e)}
                            title="删除图片"
                          >
                            ❌
                          </ActionButton>
                        </>
                      )}
                    </SurfaceActions>
                  </SurfaceItem>
                );
              })}
            </SurfaceGrid>
          </SurfaceCategory>
        ))}
      </Section>
    </Container>
  );
};

export default SurfaceSelector;