import React, { useRef, useEffect, useState, useCallback } from 'react';
import { fabric } from 'fabric';
import styled from 'styled-components';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';

const EditorContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #0a0a0a;
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #1a1a1a;
  border-bottom: 1px solid #333;
  flex-wrap: wrap;
`;

const ToolButton = styled.button`
  padding: 8px 12px;
  background: ${props => props.active ? '#ff0000' : '#333'};
  color: ${props => props.active ? 'white' : '#cccccc'};
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${props => props.active ? '#cc0000' : '#555'};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ControlGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border-left: 1px solid #333;
  
  &:first-child {
    border-left: none;
    padding-left: 0;
  }
`;

const Label = styled.label`
  font-size: 12px;
  color: #cccccc;
  font-weight: 500;
`;

const Slider = styled.input`
  width: 80px;
  height: 4px;
  background: #333;
  outline: none;
  border-radius: 2px;
  
  &::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    background: #ff0000;
    border-radius: 50%;
    cursor: pointer;
  }
`;

const CanvasContainer = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
`;

const DropZone = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border: 2px dashed #333;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  color: #666;
  background: rgba(26, 26, 26, 0.8);
  backdrop-filter: blur(10px);
  
  &.drag-active {
    border-color: #ff0000;
    color: #ff0000;
  }
  
  .icon {
    font-size: 3rem;
    margin-bottom: 16px;
  }
  
  h3 {
    font-size: 1.2rem;
    margin-bottom: 8px;
    color: #cccccc;
  }
  
  p {
    font-size: 14px;
    line-height: 1.4;
  }
`;

const ImageEditor = ({ surface, onSurfaceUpdate, onImageUpload }) => {
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const [activeObject, setActiveObject] = useState(null);
  const [tool, setTool] = useState('select');
  
  // 处理画布变化
  const handleCanvasChange = useCallback(() => {
    const currentCanvas = fabricCanvasRef.current;
    if (currentCanvas && onSurfaceUpdate) {
      const objects = currentCanvas.getObjects();
      const surfaceData = {
        objects: objects.map(obj => obj.toObject()),
        canvasData: currentCanvas.toJSON()
      };
      onSurfaceUpdate(surface, surfaceData);
    }
  }, [surface, onSurfaceUpdate]);
  
  // 初始化Fabric.js画布
  useEffect(() => {
    if (canvasRef.current && !fabricCanvasRef.current) {
      try {
        const fabricCanvas = new fabric.Canvas(canvasRef.current, {
          width: 800,
          height: 600,
          backgroundColor: '#1a1a1a'
        });

        fabricCanvasRef.current = fabricCanvas;

        // 设置画布事件
        fabricCanvas.on('selection:created', (e) => {
          setActiveObject(e.selected?.[0] || null);
        });

        fabricCanvas.on('selection:updated', (e) => {
          setActiveObject(e.selected?.[0] || null);
        });

        fabricCanvas.on('selection:cleared', () => {
          setActiveObject(null);
        });

        fabricCanvas.on('object:modified', handleCanvasChange);
      } catch (error) {
        console.error('Failed to initialize canvas:', error);
        toast.error('画布初始化失败');
      }
    }

    return () => {
      if (fabricCanvasRef.current) {
        try {
          fabricCanvasRef.current.dispose();
          fabricCanvasRef.current = null;
        } catch (error) {
          console.error('Failed to dispose canvas:', error);
        }
      }
    };
  }, [handleCanvasChange]);

  // 文件拖拽处理
  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) {
      toast.error('请选择有效的图片文件');
      return;
    }
    
    const currentCanvas = fabricCanvasRef.current;
    if (!currentCanvas) {
      toast.error('画布未准备好，请稍后再试');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        fabric.Image.fromURL(e.target.result, (img) => {
          if (!img) {
            toast.error('图片加载失败');
            return;
          }

          try {
            // 调整图片大小以适应画布
            const canvasWidth = currentCanvas.getWidth();
            const canvasHeight = currentCanvas.getHeight();
            const imgWidth = img.width;
            const imgHeight = img.height;
            
            const scale = Math.min(
              (canvasWidth * 0.8) / imgWidth,
              (canvasHeight * 0.8) / imgHeight
            );
            
            img.scale(scale);
            img.set({
              left: canvasWidth / 2,
              top: canvasHeight / 2,
              originX: 'center',
              originY: 'center'
            });
            
            currentCanvas.add(img);
            currentCanvas.setActiveObject(img);
            currentCanvas.renderAll();
            
            // 通知父组件图片已上传
            if (onImageUpload) {
              onImageUpload(file, surface);
            }
            
            handleCanvasChange();
            toast.success('图片添加成功！');
          } catch (error) {
            console.error('Failed to add image to canvas:', error);
            toast.error('添加图片失败');
          }
        }, { crossOrigin: 'anonymous' });
      } catch (error) {
        console.error('Failed to load image:', error);
        toast.error('图片加载失败');
      }
    };
    
    reader.onerror = () => {
      toast.error('文件读取失败');
    };
    
    reader.readAsDataURL(file);
  }, [surface, onImageUpload, handleCanvasChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    multiple: false,
    noClick: fabricCanvasRef.current && fabricCanvasRef.current.getObjects().length > 0
  });

  // 工具栏功能
  const handleDelete = () => {
    const currentCanvas = fabricCanvasRef.current;
    if (activeObject && currentCanvas) {
      currentCanvas.remove(activeObject);
      currentCanvas.renderAll();
      handleCanvasChange();
    }
  };

  const handleDuplicate = () => {
    const currentCanvas = fabricCanvasRef.current;
    if (activeObject && currentCanvas) {
      activeObject.clone((cloned) => {
        cloned.set({
          left: cloned.left + 20,
          top: cloned.top + 20
        });
        currentCanvas.add(cloned);
        currentCanvas.setActiveObject(cloned);
        currentCanvas.renderAll();
        handleCanvasChange();
      });
    }
  };

  const handleBringToFront = () => {
    const currentCanvas = fabricCanvasRef.current;
    if (activeObject && currentCanvas) {
      currentCanvas.bringToFront(activeObject);
      currentCanvas.renderAll();
      handleCanvasChange();
    }
  };

  const handleSendToBack = () => {
    const currentCanvas = fabricCanvasRef.current;
    if (activeObject && currentCanvas) {
      currentCanvas.sendToBack(activeObject);
      currentCanvas.renderAll();
      handleCanvasChange();
    }
  };

  const handleOpacityChange = (e) => {
    const opacity = parseFloat(e.target.value);
    const currentCanvas = fabricCanvasRef.current;
    if (activeObject && currentCanvas) {
      try {
        activeObject.set('opacity', opacity);
        currentCanvas.renderAll();
        handleCanvasChange();
      } catch (error) {
        console.error('Failed to change opacity:', error);
      }
    }
  };

  const handleRotationChange = (e) => {
    const angle = parseFloat(e.target.value);
    const currentCanvas = fabricCanvasRef.current;
    if (activeObject && currentCanvas) {
      try {
        activeObject.set('angle', angle);
        currentCanvas.renderAll();
        handleCanvasChange();
      } catch (error) {
        console.error('Failed to change rotation:', error);
      }
    }
  };

  const clearCanvas = () => {
    const currentCanvas = fabricCanvasRef.current;
    if (currentCanvas) {
      try {
        currentCanvas.clear();
        currentCanvas.backgroundColor = '#1a1a1a';
        currentCanvas.renderAll();
        handleCanvasChange();
        toast.success('画布已清空');
      } catch (error) {
        console.error('Failed to clear canvas:', error);
        toast.error('清空画布失败');
      }
    }
  };

  const hasObjects = fabricCanvasRef.current && fabricCanvasRef.current.getObjects().length > 0;

  return (
    <EditorContainer>
      <Toolbar>
        <ControlGroup>
          <ToolButton
            active={tool === 'select'}
            onClick={() => setTool('select')}
          >
            选择
          </ToolButton>
          <ToolButton onClick={clearCanvas}>
            清空
          </ToolButton>
        </ControlGroup>

        {activeObject && (
          <>
            <ControlGroup>
              <ToolButton onClick={handleDelete}>
                删除
              </ToolButton>
              <ToolButton onClick={handleDuplicate}>
                复制
              </ToolButton>
            </ControlGroup>

            <ControlGroup>
              <ToolButton onClick={handleBringToFront}>
                置顶
              </ToolButton>
              <ToolButton onClick={handleSendToBack}>
                置底
              </ToolButton>
            </ControlGroup>

            <ControlGroup>
              <Label>透明度</Label>
              <Slider
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={activeObject.opacity || 1}
                onChange={handleOpacityChange}
              />
            </ControlGroup>

            <ControlGroup>
              <Label>旋转</Label>
              <Slider
                type="range"
                min="0"
                max="360"
                step="1"
                value={activeObject.angle || 0}
                onChange={handleRotationChange}
              />
            </ControlGroup>
          </>
        )}
      </Toolbar>

      <CanvasContainer {...getRootProps()}>
        <input {...getInputProps()} />
        <canvas ref={canvasRef} />
        
        {!hasObjects && (
          <DropZone className={isDragActive ? 'drag-active' : ''}>
            <div className="icon">🖼️</div>
            <h3>
              {isDragActive ? '放开以添加图片' : '拖拽图片到这里'}
            </h3>
            <p>
              支持 JPEG、PNG、WebP 格式
              <br />
              或点击选择文件
            </p>
          </DropZone>
        )}
      </CanvasContainer>
    </EditorContainer>
  );
};

export default ImageEditor;