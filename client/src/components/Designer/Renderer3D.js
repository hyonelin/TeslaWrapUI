import React, { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Html } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import * as THREE from 'three';
import styled from 'styled-components';
import ModelPlaceholder from './ModelPlaceholder';

const RendererContainer = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
`;

const Controls = styled.div`
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ControlButton = styled.button`
  padding: 8px 12px;
  background: rgba(26, 26, 26, 0.9);
  color: #ffffff;
  border: 1px solid #333;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  backdrop-filter: blur(10px);
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(255, 0, 0, 0.8);
    border-color: #ff0000;
  }
  
  &.active {
    background: #ff0000;
    border-color: #ff0000;
  }
`;

const ViewSelector = styled.div`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: flex;
  gap: 8px;
  background: rgba(26, 26, 26, 0.9);
  padding: 8px;
  border-radius: 8px;
  backdrop-filter: blur(10px);
`;

const ViewButton = styled.button`
  padding: 8px 16px;
  background: ${props => props.active ? '#ff0000' : 'transparent'};
  color: ${props => props.active ? 'white' : '#cccccc'};
  border: 1px solid ${props => props.active ? '#ff0000' : '#333'};
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #ff0000;
    color: white;
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #cccccc;
  
  .spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #333;
    border-top: 4px solid #ff0000;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16px;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// 车辆模型组件
const CarModel = ({ carModel, surfaces, wireframe, showTextures }) => {
  const meshRef = useRef();
  const [textures, setTextures] = useState({});
  const [modelError, setModelError] = useState(false);
  
  // 加载3D模型
  const gltf = useLoader(GLTFLoader, `/models/${carModel}.glb`);
  
  // 加载表面贴图
  useEffect(() => {
    const loadTextures = async () => {
      const textureLoader = new THREE.TextureLoader();
      const loadedTextures = {};
      
      for (const surface of surfaces) {
        if (surface.imageUrl) {
          try {
            const texture = await new Promise((resolve, reject) => {
              textureLoader.load(
                surface.imageUrl,
                resolve,
                undefined,
                reject
              );
            });
            loadedTextures[surface.name] = texture;
          } catch (error) {
            console.warn(`Failed to load texture for ${surface.name}:`, error);
          }
        }
      }
      
      setTextures(loadedTextures);
    };
    
    if (surfaces.length > 0) {
      loadTextures();
    }
  }, [surfaces]);
  
  // 应用贴图到模型
  useEffect(() => {
    if (gltf && gltf.scene) {
      gltf.scene.traverse((child) => {
        if (child.isMesh) {
          // 根据mesh名称应用对应的贴图
          const surfaceName = child.name.toLowerCase();
          const texture = textures[surfaceName];
          
          if (texture && showTextures) {
            child.material = new THREE.MeshStandardMaterial({
              map: texture,
              wireframe: wireframe
            });
          } else {
            child.material = new THREE.MeshStandardMaterial({
              color: wireframe ? 0x333333 : 0x888888,
              wireframe: wireframe
            });
          }
        }
      });
    }
  }, [gltf, textures, wireframe, showTextures]);
  
  // 旋转动画
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });
  
  if (!gltf) return null;
  
  return (
    <primitive 
      ref={meshRef}
      object={gltf.scene} 
      scale={[1, 1, 1]}
      position={[0, -1, 0]}
    />
  );
};

// 相机预设位置
const cameraPositions = {
  front: [0, 0, 5],
  back: [0, 0, -5],
  left: [-5, 0, 0],
  right: [5, 0, 0],
  top: [0, 5, 0],
  perspective: [3, 2, 3]
};

const Renderer3D = ({ carModel = 'model-3', surfaces = [] }) => {
  const [currentView, setCurrentView] = useState('perspective');
  const [wireframe, setWireframe] = useState(false);
  const [showTextures, setShowTextures] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [modelAvailable, setModelAvailable] = useState(true);
  const controlsRef = useRef();

  // 检查模型文件是否存在
  useEffect(() => {
    const checkModelFile = async () => {
      try {
        const response = await fetch(`/models/${carModel}.glb`, { method: 'HEAD' });
        setModelAvailable(response.ok);
      } catch (error) {
        setModelAvailable(false);
      }
    };
    
    checkModelFile();
  }, [carModel]);
  
  // 切换视角
  const handleViewChange = (view) => {
    setCurrentView(view);
    if (controlsRef.current) {
      const [x, y, z] = cameraPositions[view];
      controlsRef.current.setPosition(x, y, z, true);
    }
  };
  
  // 渲染截图
  const handleScreenshot = () => {
    // 这里可以实现截图功能
    console.log('Taking screenshot...');
  };
  
  // 如果模型文件不存在，显示占位符
  if (!modelAvailable) {
    return <ModelPlaceholder carModel={carModel} />;
  }

  return (
    <RendererContainer>
      <Controls>
        <ControlButton
          className={wireframe ? 'active' : ''}
          onClick={() => setWireframe(!wireframe)}
        >
          {wireframe ? '实体模式' : '线框模式'}
        </ControlButton>
        
        <ControlButton
          className={showTextures ? 'active' : ''}
          onClick={() => setShowTextures(!showTextures)}
        >
          {showTextures ? '隐藏贴图' : '显示贴图'}
        </ControlButton>
        
        <ControlButton
          className={autoRotate ? 'active' : ''}
          onClick={() => setAutoRotate(!autoRotate)}
        >
          {autoRotate ? '停止旋转' : '自动旋转'}
        </ControlButton>
        
        <ControlButton onClick={handleScreenshot}>
          📷 截图
        </ControlButton>
      </Controls>
      
      <ViewSelector>
        {Object.keys(cameraPositions).map(view => (
          <ViewButton
            key={view}
            active={currentView === view}
            onClick={() => handleViewChange(view)}
          >
            {view === 'perspective' ? '透视' : 
             view === 'front' ? '前视' :
             view === 'back' ? '后视' :
             view === 'left' ? '左视' :
             view === 'right' ? '右视' :
             view === 'top' ? '顶视' : view}
          </ViewButton>
        ))}
      </ViewSelector>
      
      <Canvas
        camera={{ position: cameraPositions.perspective, fov: 50 }}
        shadows
      >
        <Suspense fallback={
          <Html center>
            <LoadingSpinner>
              <div className="spinner"></div>
              <div>加载3D模型中...</div>
            </LoadingSpinner>
          </Html>
        }>
          {/* 灯光设置 */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
          
          {/* 环境贴图 */}
          <Environment preset="studio" />
          
          {/* 车辆模型 */}
          <CarModel 
            carModel={carModel}
            surfaces={surfaces}
            wireframe={wireframe}
            showTextures={showTextures}
          />
          
          {/* 地面阴影 */}
          <ContactShadows
            position={[0, -1.4, 0]}
            opacity={0.4}
            scale={10}
            blur={2.5}
            far={4.5}
          />
          
          {/* 相机控制 */}
          <OrbitControls
            ref={controlsRef}
            autoRotate={autoRotate}
            autoRotateSpeed={2}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={2}
            maxDistance={10}
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 2}
          />
        </Suspense>
      </Canvas>
    </RendererContainer>
  );
};

export default Renderer3D;