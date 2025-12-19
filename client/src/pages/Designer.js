import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWrap } from '../contexts/WrapContext';
import { useAuth } from '../contexts/AuthContext';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import SurfaceSelector from '../components/Designer/SurfaceSelector';
import ImageEditor from '../components/Designer/ImageEditor';
import Renderer3D from '../components/Designer/Renderer3D';

const Container = styled.div`
  min-height: 90vh;
  background: #0a0a0a;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  background: #1a1a1a;
  border-bottom: 1px solid #333;
  padding: 20px 0;
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.h1`
  font-size: 1.8rem;
  font-weight: 700;
  color: #ffffff;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 16px;
`;

const Button = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &.primary {
    background: linear-gradient(135deg, #ff0000, #cc0000);
    color: white;
    
    &:hover {
      background: linear-gradient(135deg, #cc0000, #990000);
    }
  }
  
  &.secondary {
    background: transparent;
    color: #cccccc;
    border: 2px solid #333;
    
    &:hover {
      border-color: #555;
      background: #333;
    }
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
`;

const Sidebar = styled.div`
  width: 320px;
  background: #1a1a1a;
  border-right: 1px solid #333;
  overflow-y: auto;
`;

const WorkArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const ViewTabs = styled.div`
  display: flex;
  background: #1a1a1a;
  border-bottom: 1px solid #333;
`;

const ViewTab = styled.button`
  padding: 12px 24px;
  background: ${props => props.active ? '#333' : 'transparent'};
  color: ${props => props.active ? '#ffffff' : '#cccccc'};
  border: none;
  border-bottom: 2px solid ${props => props.active ? '#ff0000' : 'transparent'};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #333;
    color: #ffffff;
  }
`;

const Canvas = styled.div`
  flex: 1;
  background: #0a0a0a;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;

const PlaceholderContent = styled.div`
  text-align: center;
  color: #666;
  
  .icon {
    font-size: 4rem;
    margin-bottom: 16px;
  }
  
  h3 {
    font-size: 1.5rem;
    margin-bottom: 8px;
    color: #cccccc;
  }
  
  p {
    font-size: 1rem;
    line-height: 1.6;
  }
`;



const NewWrapModal = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 16px;
  padding: 32px;
  width: 90%;
  max-width: 500px;
`;

const ModalTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 24px;
  text-align: center;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  font-weight: 600;
  color: #cccccc;
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #333;
  border-radius: 8px;
  background: #0a0a0a;
  color: #ffffff;
  font-size: 16px;
  
  &:focus {
    outline: none;
    border-color: #ff0000;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #333;
  border-radius: 8px;
  background: #0a0a0a;
  color: #ffffff;
  font-size: 16px;
  resize: vertical;
  min-height: 80px;
  
  &:focus {
    outline: none;
    border-color: #ff0000;
  }
`;

const ModelGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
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

const ModalActions = styled.div`
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  margin-top: 24px;
`;

const Designer = () => {
  const { wrapId } = useParams();
  const navigate = useNavigate();
  const { currentWrap, createWrap, fetchWrap, fetchAnonymousDesign, uploadSurface, loading, setCurrentWrap } = useWrap();
  const { isAuthenticated } = useAuth();
  
  const [activeView, setActiveView] = useState('design');
  const [selectedSurface, setSelectedSurface] = useState(null);
  const [showNewWrapModal, setShowNewWrapModal] = useState(!wrapId && !currentWrap);
  const [newWrapData, setNewWrapData] = useState({
    name: '',
    description: '',
    carModel: 'model-3'
  });

  const carModels = [
    { id: 'model-s', name: 'Model S' },
    { id: 'model-3', name: 'Model 3' },
    { id: 'model-x', name: 'Model X' },
    { id: 'model-y', name: 'Model Y' },
    { id: 'cybertruck', name: 'Cybertruck' }
  ];



  useEffect(() => {
    if (wrapId && !currentWrap) {
      // 尝试获取匿名设计，如果失败则尝试获取用户设计
      fetchAnonymousDesign(wrapId).then(design => {
        if (!design && isAuthenticated) {
          fetchWrap(wrapId);
        }
      });
    }
  }, [wrapId, currentWrap, fetchWrap, fetchAnonymousDesign, isAuthenticated]);

  const handleCreateWrap = async () => {
    if (!newWrapData.name.trim()) {
      toast.error('请输入设计名称');
      return;
    }

    // 如果用户未登录，创建匿名设计
    const anonymous = !isAuthenticated;
    const result = await createWrap(newWrapData, anonymous);
    
    if (result.success) {
      setShowNewWrapModal(false);
      const wrapId = result.wrap._id || result.wrap.id;
      navigate(`/designer/${wrapId}`);
    }
  };

  // const handleSaveDesign = async () => {
  //   if (isAnonymous && currentWrap) {
  //     const result = await saveAnonymousDesign(currentWrap.id);
  //     if (result.requireLogin) {
  //       toast.error('请先登录以保存设计');
  //       navigate('/login');
  //     }
  //   } else {
  //     // 处理已登录用户的保存逻辑
  //     toast.success('设计已保存');
  //   }
  // };

  const handleSurfaceClick = (surface) => {
    setSelectedSurface(surface);
  };

  const handleCarModelChange = (carModel) => {
    if (currentWrap) {
      // 更新当前设计的车型
      setCurrentWrap({
        ...currentWrap,
        carModel: carModel
      });
      // 清除当前选中的表面，因为不同车型的表面不同
      setSelectedSurface(null);
      console.log('Switching to car model:', carModel);
    } else {
      // 如果没有当前设计，更新新建设计的车型
      setNewWrapData({
        ...newWrapData,
        carModel: carModel
      });
    }
  };

  const handleSurfaceUpdate = (surface, surfaceData) => {
    // 处理表面更新
    console.log('Surface updated:', surface, surfaceData);
  };

  const handleImageUpload = async (file, surface) => {
    if (currentWrap && surface) {
      const wrapId = currentWrap._id || currentWrap.id;
      await uploadSurface(wrapId, surface.name, file);
    }
  };

  const handleSurfaceDelete = (surfaceName) => {
    // 处理表面删除
    console.log('Delete surface:', surfaceName);
  };

  const handleSurfaceClear = (surfaceName) => {
    // 处理表面清除
    console.log('Clear surface:', surfaceName);
  };

  // const getSurfaceStatus = (surfaceName) => {
  //   if (!currentWrap) return false;
  //   return currentWrap.surfaces.some(s => s.name === surfaceName);
  // };

  const renderDesignView = () => {
    if (!selectedSurface) {
      return (
        <PlaceholderContent>
          <div className="icon">🎨</div>
          <h3>选择表面开始设计</h3>
          <p>请从左侧选择要编辑的车身表面</p>
        </PlaceholderContent>
      );
    }

    return (
      <ImageEditor
        surface={selectedSurface}
        onSurfaceUpdate={handleSurfaceUpdate}
        onImageUpload={handleImageUpload}
      />
    );
  };

  const render3DView = () => (
    <Renderer3D
      carModel={currentWrap?.carModel || 'model-3'}
      surfaces={currentWrap?.surfaces || []}
    />
  );

  if (loading) {
    return (
      <Container>
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <HeaderContent>
          <Title>
            {currentWrap ? currentWrap.name : '新建设计'}
          </Title>
          <ActionButtons>
            <Button className="secondary">保存</Button>
            <Button className="primary">渲染</Button>
            <Button className="secondary">分享</Button>
          </ActionButtons>
        </HeaderContent>
      </Header>

      <MainContent>
        <Sidebar>
          <SurfaceSelector
            selectedCarModel={currentWrap?.carModel || 'model-3'}
            onCarModelChange={handleCarModelChange}
            selectedSurface={selectedSurface}
            onSurfaceSelect={handleSurfaceClick}
            surfaces={currentWrap?.surfaces || []}
            onSurfaceDelete={handleSurfaceDelete}
            onSurfaceClear={handleSurfaceClear}
          />
        </Sidebar>

        <WorkArea>
          <ViewTabs>
            <ViewTab
              active={activeView === 'design'}
              onClick={() => setActiveView('design')}
            >
              设计视图
            </ViewTab>
            <ViewTab
              active={activeView === '3d'}
              onClick={() => setActiveView('3d')}
            >
              3D预览
            </ViewTab>
          </ViewTabs>

          <Canvas>
            {activeView === 'design' ? renderDesignView() : render3DView()}
          </Canvas>
        </WorkArea>
      </MainContent>

      {showNewWrapModal && (
        <NewWrapModal
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <ModalContent>
            <ModalTitle>创建新设计</ModalTitle>
            
            <FormGroup>
              <Label>设计名称</Label>
              <Input
                type="text"
                value={newWrapData.name}
                onChange={(e) => setNewWrapData({
                  ...newWrapData,
                  name: e.target.value
                })}
                placeholder="为你的设计起个名字"
              />
            </FormGroup>

            <FormGroup>
              <Label>描述（可选）</Label>
              <TextArea
                value={newWrapData.description}
                onChange={(e) => setNewWrapData({
                  ...newWrapData,
                  description: e.target.value
                })}
                placeholder="描述你的设计理念"
              />
            </FormGroup>

            <FormGroup>
              <Label>车型</Label>
              <ModelGrid>
                {carModels.map(model => (
                  <ModelButton
                    key={model.id}
                    selected={newWrapData.carModel === model.id}
                    onClick={() => setNewWrapData({
                      ...newWrapData,
                      carModel: model.id
                    })}
                  >
                    {model.name}
                  </ModelButton>
                ))}
              </ModelGrid>
            </FormGroup>

            <ModalActions>
              <Button 
                className="secondary"
                onClick={() => {
                  setShowNewWrapModal(false);
                  navigate('/');
                }}
              >
                取消
              </Button>
              <Button 
                className="primary"
                onClick={handleCreateWrap}
              >
                创建
              </Button>
            </ModalActions>
          </ModalContent>
        </NewWrapModal>
      )}
    </Container>
  );
};

export default Designer;