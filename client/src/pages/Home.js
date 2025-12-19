import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const Hero = styled.section`
  min-height: 90vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
  position: relative;
  overflow: hidden;
`;

const HeroContent = styled.div`
  text-align: center;
  max-width: 800px;
  padding: 0 20px;
  z-index: 2;
`;

const Title = styled(motion.h1)`
  font-size: 4rem;
  font-weight: 900;
  margin-bottom: 24px;
  background: linear-gradient(135deg, #ffffff, #ff0000);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  
  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const Subtitle = styled(motion.p)`
  font-size: 1.5rem;
  color: #cccccc;
  margin-bottom: 48px;
  line-height: 1.6;
  
  @media (max-width: 768px) {
    font-size: 1.2rem;
  }
`;

const CTAButtons = styled(motion.div)`
  display: flex;
  gap: 24px;
  justify-content: center;
  flex-wrap: wrap;
`;

const Features = styled.section`
  padding: 100px 0;
  background: #0a0a0a;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 40px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`;

const FeatureCard = styled(motion.div)`
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 16px;
  padding: 40px 32px;
  text-align: center;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #ff0000;
    transform: translateY(-8px);
    box-shadow: 0 20px 40px rgba(255, 0, 0, 0.1);
  }
`;

const FeatureIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 24px;
`;

const FeatureTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 16px;
  color: #ffffff;
`;

const FeatureDescription = styled.p`
  color: #cccccc;
  line-height: 1.6;
`;

const BackgroundPattern = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0.1;
  background-image: 
    radial-gradient(circle at 25% 25%, #ff0000 2px, transparent 2px),
    radial-gradient(circle at 75% 75%, #ffffff 1px, transparent 1px);
  background-size: 100px 100px;
  animation: float 20s ease-in-out infinite;
  
  @keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-20px) rotate(1deg); }
  }
`;

const Home = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: '🎨',
      title: '直观设计',
      description: '拖拽式界面，轻松为每个车身表面设计独特的贴膜图案'
    },
    {
      icon: '🚗',
      title: '多车型支持',
      description: '支持Model S、Model 3、Model X、Model Y和Cybertruck'
    },
    {
      icon: '🔄',
      title: '实时渲染',
      description: '3D实时预览，360度查看你的设计效果'
    },
    {
      icon: '📤',
      title: '一键导出',
      description: '高质量图片导出，直接用于生产制作'
    },
    {
      icon: '🌐',
      title: '社区分享',
      description: '与全球Tesla车主分享你的创意设计'
    },
    {
      icon: '⚡',
      title: '快速制作',
      description: '从设计到导出，整个流程只需几分钟'
    }
  ];

  return (
    <>
      <Hero>
        <BackgroundPattern />
        <HeroContent>
          <Title
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            Tesla 定制贴膜设计
          </Title>
          <Subtitle
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            专业的Tesla车身贴膜设计平台
            <br />
            让你的Tesla独一无二
          </Subtitle>
          <CTAButtons
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            {isAuthenticated ? (
              <Link to="/designer" className="btn btn-primary">
                开始设计
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary">
                  免费注册
                </Link>
                <Link to="/gallery" className="btn btn-outline">
                  浏览模板
                </Link>
              </>
            )}
          </CTAButtons>
        </HeroContent>
      </Hero>

      <Features>
        <div className="container">
          <motion.h2
            style={{
              textAlign: 'center',
              fontSize: '3rem',
              fontWeight: '800',
              marginBottom: '80px',
              color: '#ffffff'
            }}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            强大功能
          </motion.h2>
          <FeaturesGrid>
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <FeatureIcon>{feature.icon}</FeatureIcon>
                <FeatureTitle>{feature.title}</FeatureTitle>
                <FeatureDescription>{feature.description}</FeatureDescription>
              </FeatureCard>
            ))}
          </FeaturesGrid>
        </div>
      </Features>
    </>
  );
};

export default Home;