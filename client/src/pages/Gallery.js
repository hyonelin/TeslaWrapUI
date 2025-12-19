import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const Container = styled.div`
  min-height: 90vh;
  padding: 40px 0;
  background: #0a0a0a;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 60px;
`;

const Title = styled.h1`
  font-size: 3rem;
  font-weight: 800;
  margin-bottom: 16px;
  background: linear-gradient(135deg, #ffffff, #ff0000);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const Subtitle = styled.p`
  font-size: 1.2rem;
  color: #cccccc;
  max-width: 600px;
  margin: 0 auto;
`;

const FilterBar = styled.div`
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 40px;
  padding: 0 20px;
`;

const FilterButton = styled.button`
  padding: 10px 20px;
  border: 2px solid ${props => props.active ? '#ff0000' : '#333'};
  background: ${props => props.active ? '#ff0000' : 'transparent'};
  color: ${props => props.active ? 'white' : '#cccccc'};
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 600;
  
  &:hover {
    border-color: #ff0000;
    color: white;
  }
`;

const SearchBar = styled.div`
  max-width: 500px;
  margin: 0 auto 40px;
  padding: 0 20px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 12px 20px;
  border: 2px solid #333;
  border-radius: 25px;
  background: #1a1a1a;
  color: #ffffff;
  font-size: 16px;
  
  &:focus {
    outline: none;
    border-color: #ff0000;
  }
  
  &::placeholder {
    color: #666;
  }
`;

const TemplatesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 30px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`;

const TemplateCard = styled(motion.div)`
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:hover {
    border-color: #ff0000;
    transform: translateY(-8px);
    box-shadow: 0 20px 40px rgba(255, 0, 0, 0.1);
  }
`;

const TemplateImage = styled.div`
  height: 200px;
  background: linear-gradient(135deg, #333, #555);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-size: 48px;
`;

const TemplateInfo = styled.div`
  padding: 20px;
`;

const TemplateName = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  margin-bottom: 8px;
  color: #ffffff;
`;

const TemplateDescription = styled.p`
  color: #cccccc;
  font-size: 14px;
  margin-bottom: 12px;
  line-height: 1.4;
`;

const TemplateStats = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #666;
`;

const CarModelBadge = styled.span`
  background: #ff0000;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  
  .spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #333;
    border-top: 4px solid #ff0000;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #666;
  
  h3 {
    font-size: 1.5rem;
    margin-bottom: 16px;
    color: #cccccc;
  }
  
  p {
    font-size: 1rem;
    line-height: 1.6;
  }
`;

const Gallery = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeCarModel, setActiveCarModel] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryStats, setCategoryStats] = useState({});

  const categories = [
    { id: 'all', name: '全部' },
    { id: 'official', name: '官方模板' },
    { id: 'site-created', name: '站点制作' },
    { id: 'user-uploaded', name: '用户上传' }
  ];

  const carModels = [
    { id: 'all', name: '全部车型' },
    { id: 'model-s', name: 'Model S' },
    { id: 'model-3', name: 'Model 3' },
    { id: 'model-x', name: 'Model X' },
    { id: 'model-y', name: 'Model Y' },
    { id: 'cybertruck', name: 'Cybertruck' }
  ];

  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (activeCategory !== 'all') {
        params.append('category', activeCategory);
      }
      if (activeCarModel !== 'all') {
        params.append('carModel', activeCarModel);
      }
      if (searchTerm) {
        params.append('search', searchTerm);
      }

      const response = await axios.get(`/api/templates?${params.toString()}`);
      setTemplates(response.data.templates);
      setCategoryStats(response.data.categoryStats);
    } catch (error) {
      console.error('获取模板失败:', error);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, activeCarModel, searchTerm]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const handleTemplateClick = (template) => {
    // 这里可以打开模板详情页面或者直接基于模板创建新设计
    console.log('点击模板:', template);
  };

  return (
    <Container>
      <div className="container">
        <Header>
          <Title>模板库</Title>
          <Subtitle>
            浏览精美的Tesla贴膜设计模板，找到灵感或直接使用
          </Subtitle>
        </Header>

        <SearchBar>
          <SearchInput
            type="text"
            placeholder="搜索模板名称、描述或标签..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchBar>

        <FilterBar>
          {categories.map(category => (
            <FilterButton
              key={category.id}
              active={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
            >
              {category.name}
              {categoryStats[category.id] && ` (${categoryStats[category.id]})`}
            </FilterButton>
          ))}
        </FilterBar>

        <FilterBar>
          {carModels.map(model => (
            <FilterButton
              key={model.id}
              active={activeCarModel === model.id}
              onClick={() => setActiveCarModel(model.id)}
            >
              {model.name}
            </FilterButton>
          ))}
        </FilterBar>

        {loading ? (
          <LoadingSpinner>
            <div className="spinner"></div>
          </LoadingSpinner>
        ) : templates.length > 0 ? (
          <TemplatesGrid>
            {templates.map((template, index) => (
              <TemplateCard
                key={template._id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                onClick={() => handleTemplateClick(template)}
              >
                <TemplateImage>
                  🚗
                </TemplateImage>
                <TemplateInfo>
                  <TemplateName>{template.name}</TemplateName>
                  <TemplateDescription>
                    {template.description || '暂无描述'}
                  </TemplateDescription>
                  <TemplateStats>
                    <div>
                      <CarModelBadge>
                        {carModels.find(m => m.id === template.carModel)?.name || template.carModel}
                      </CarModelBadge>
                    </div>
                    <div>
                      ❤️ {template.likes?.length || 0} | 
                      📥 {template.downloads || 0} | 
                      👁️ {template.views || 0}
                    </div>
                  </TemplateStats>
                </TemplateInfo>
              </TemplateCard>
            ))}
          </TemplatesGrid>
        ) : (
          <EmptyState>
            <h3>暂无模板</h3>
            <p>
              {searchTerm 
                ? `没有找到包含"${searchTerm}"的模板，请尝试其他关键词`
                : '当前分类下暂无模板，请选择其他分类或稍后再试'
              }
            </p>
          </EmptyState>
        )}
      </div>
    </Container>
  );
};

export default Gallery;