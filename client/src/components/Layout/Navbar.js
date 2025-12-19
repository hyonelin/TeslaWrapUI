import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const Nav = styled.nav`
  background: rgba(10, 10, 10, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #333;
  padding: 0;
  position: sticky;
  top: 0;
  z-index: 1000;
`;

const NavContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
`;

const Logo = styled(Link)`
  font-size: 24px;
  font-weight: bold;
  color: #ffffff;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 8px;
  
  &:hover {
    color: #ff0000;
  }
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 32px;
  
  @media (max-width: 768px) {
    display: ${props => props.isOpen ? 'flex' : 'none'};
    position: absolute;
    top: 70px;
    left: 0;
    right: 0;
    background: rgba(10, 10, 10, 0.98);
    flex-direction: column;
    padding: 20px;
    border-bottom: 1px solid #333;
    gap: 20px;
  }
`;

const NavLink = styled(Link)`
  color: #ffffff;
  text-decoration: none;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 6px;
  transition: all 0.2s ease;
  position: relative;
  
  &:hover {
    color: #ff0000;
    background: rgba(255, 0, 0, 0.1);
  }
  
  &.active {
    color: #ff0000;
    background: rgba(255, 0, 0, 0.1);
  }
`;

const UserMenu = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
`;

const UserButton = styled.button`
  background: none;
  border: none;
  color: #ffffff;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const DropdownMenu = styled(motion.div)`
  position: absolute;
  top: 100%;
  right: 0;
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 8px;
  padding: 8px 0;
  min-width: 180px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
`;

const DropdownItem = styled.button`
  width: 100%;
  background: none;
  border: none;
  color: #ffffff;
  padding: 12px 16px;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const MobileMenuButton = styled.button`
  display: none;
  background: none;
  border: none;
  color: #ffffff;
  font-size: 24px;
  cursor: pointer;
  
  @media (max-width: 768px) {
    display: block;
  }
`;

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsUserMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <Nav>
      <NavContainer>
        <Logo to="/">
          <span>🚗</span>
          TeslaWrapUI
        </Logo>

        <NavLinks isOpen={isMenuOpen}>
          <NavLink 
            to="/" 
            className={isActive('/') ? 'active' : ''}
            onClick={() => setIsMenuOpen(false)}
          >
            首页
          </NavLink>
          <NavLink 
            to="/gallery" 
            className={isActive('/gallery') ? 'active' : ''}
            onClick={() => setIsMenuOpen(false)}
          >
            模板库
          </NavLink>
          <NavLink 
            to="/designer" 
            className={isActive('/designer') ? 'active' : ''}
            onClick={() => setIsMenuOpen(false)}
          >
            设计器
          </NavLink>
        </NavLinks>

        <UserMenu>
          {isAuthenticated ? (
            <>
              <UserButton 
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              >
                {user?.username} ▼
              </UserButton>
              {isUserMenuOpen && (
                <DropdownMenu
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <DropdownItem onClick={() => {
                    navigate('/profile');
                    setIsUserMenuOpen(false);
                  }}>
                    个人中心
                  </DropdownItem>
                  <DropdownItem onClick={() => {
                    navigate('/designer');
                    setIsUserMenuOpen(false);
                  }}>
                    我的设计
                  </DropdownItem>
                  <DropdownItem onClick={handleLogout}>
                    退出登录
                  </DropdownItem>
                </DropdownMenu>
              )}
            </>
          ) : (
            <>
              <NavLink to="/login">登录</NavLink>
              <NavLink to="/register" className="btn btn-primary">
                注册
              </NavLink>
            </>
          )}
        </UserMenu>

        <MobileMenuButton onClick={() => setIsMenuOpen(!isMenuOpen)}>
          ☰
        </MobileMenuButton>
      </NavContainer>
    </Nav>
  );
};

export default Navbar;