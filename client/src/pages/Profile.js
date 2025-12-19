import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useWrap } from '../contexts/WrapContext';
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

const Avatar = styled.div`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff0000, #cc0000);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  color: white;
  margin: 0 auto 24px;
`;

const UserName = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 8px;
`;

const UserEmail = styled.p`
  font-size: 1.1rem;
  color: #cccccc;
  margin-bottom: 24px;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
  max-width: 800px;
  margin: 0 auto 60px;
`;

const StatCard = styled.div`
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 24px;
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #ff0000;
  margin-bottom: 8px;
`;

const StatLabel = styled.div`
  color: #cccccc;
  font-weight: 500;
`;

const Section = styled.section`
  margin-bottom: 60px;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  font-weight: 700;
  color: #ffffff;
`;

const CreateButton = styled(Link)`
  background: linear-gradient(135deg, #ff0000, #cc0000);
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s ease;
  
  &:hover {
    background: linear-gradient(135deg, #cc0000, #990000);
    transform: translateY(-2px);
  }
`;

const WrapsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
`;

const WrapCard = styled(motion.div)`
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #ff0000;
    transform: translateY(-4px);
  }
`;

const WrapImage = styled.div`
  height: 180px;
  background: linear-gradient(135deg, #333, #555);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-size: 3rem;
`;

const WrapInfo = styled.div`
  padding: 20px;
`;

const WrapName = styled.h3`
  font-size: 1.2rem;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 8px;
`;

const WrapDescription = styled.p`
  color: #cccccc;
  font-size: 14px;
  margin-bottom: 16px;
  line-height: 1.4;
`;

const WrapMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #666;
`;

const WrapActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  padding: 6px 12px;
  border: 1px solid #333;
  background: transparent;
  color: #cccccc;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #ff0000;
    color: #ff0000;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #666;
  
  .icon {
    font-size: 4rem;
    margin-bottom: 16px;
  }
  
  h3 {
    font-size: 1.5rem;
    margin-bottom: 16px;
    color: #cccccc;
  }
  
  p {
    font-size: 1rem;
    line-height: 1.6;
    margin-bottom: 24px;
  }
`;

const Profile = () => {
  const { user } = useAuth();
  const { wraps, fetchMyWraps, loading } = useWrap();
  const [stats, setStats] = useState({
    totalWraps: 0,
    publicWraps: 0,
    totalViews: 0,
    totalLikes: 0
  });

  useEffect(() => {
    fetchMyWraps();
  }, [fetchMyWraps]);

  useEffect(() => {
    if (wraps.length > 0) {
      const newStats = wraps.reduce((acc, wrap) => ({
        totalWraps: acc.totalWraps + 1,
        publicWraps: acc.publicWraps + (wrap.isPublic ? 1 : 0),
        totalViews: acc.totalViews + (wrap.views || 0),
        totalLikes: acc.totalLikes + (wrap.likes?.length || 0)
      }), {
        totalWraps: 0,
        publicWraps: 0,
        totalViews: 0,
        totalLikes: 0
      });
      setStats(newStats);
    }
  }, [wraps]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-CN');
  };

  if (!user) {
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
      <div className="container">
        <Header>
          <Avatar>
            {user.username.charAt(0).toUpperCase()}
          </Avatar>
          <UserName>{user.username}</UserName>
          <UserEmail>{user.email}</UserEmail>
          
          <StatsGrid>
            <StatCard>
              <StatNumber>{stats.totalWraps}</StatNumber>
              <StatLabel>总设计数</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{stats.publicWraps}</StatNumber>
              <StatLabel>公开设计</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{stats.totalViews}</StatNumber>
              <StatLabel>总浏览量</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{stats.totalLikes}</StatNumber>
              <StatLabel>获得点赞</StatLabel>
            </StatCard>
          </StatsGrid>
        </Header>

        <Section>
          <SectionHeader>
            <SectionTitle>我的设计</SectionTitle>
            <CreateButton to="/designer">
              + 创建新设计
            </CreateButton>
          </SectionHeader>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          ) : wraps.length > 0 ? (
            <WrapsGrid>
              {wraps.map((wrap, index) => (
                <WrapCard
                  key={wrap._id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <WrapImage>
                    🚗
                  </WrapImage>
                  <WrapInfo>
                    <WrapName>{wrap.name}</WrapName>
                    <WrapDescription>
                      {wrap.description || '暂无描述'}
                    </WrapDescription>
                    <WrapMeta>
                      <div>
                        创建于 {formatDate(wrap.createdAt)}
                      </div>
                      <div>
                        {wrap.carModel.toUpperCase()}
                      </div>
                    </WrapMeta>
                    <WrapActions>
                      <ActionButton
                        as={Link}
                        to={`/designer/${wrap._id}`}
                      >
                        编辑
                      </ActionButton>
                      <ActionButton>
                        分享
                      </ActionButton>
                      <ActionButton>
                        删除
                      </ActionButton>
                    </WrapActions>
                  </WrapInfo>
                </WrapCard>
              ))}
            </WrapsGrid>
          ) : (
            <EmptyState>
              <div className="icon">🎨</div>
              <h3>还没有设计作品</h3>
              <p>
                开始创建你的第一个Tesla贴膜设计吧！
                <br />
                选择车型，上传图片，打造独一无二的外观。
              </p>
              <CreateButton to="/designer">
                创建第一个设计
              </CreateButton>
            </EmptyState>
          )}
        </Section>
      </div>
    </Container>
  );
};

export default Profile;