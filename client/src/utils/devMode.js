// 检查是否在开发模式（无数据库）
export const isDevMode = () => {
  return localStorage.getItem('devMode') === 'true';
};

// 设置开发模式状态
export const setDevMode = (enabled) => {
  if (enabled) {
    localStorage.setItem('devMode', 'true');
  } else {
    localStorage.removeItem('devMode');
  }
};

// 检查API响应是否表明开发模式
export const checkDevModeFromResponse = (response) => {
  const devModeHeader = response.headers?.['x-dev-mode'];
  if (devModeHeader === 'true') {
    setDevMode(true);
    return true;
  }
  return false;
};

// 开发模式提示组件
export const DevModeNotice = () => {
  if (!isDevMode()) return null;
  
  return (
    <div style={{
      position: 'fixed',
      top: '70px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: 'rgba(255, 165, 0, 0.9)',
      color: '#000',
      padding: '8px 16px',
      borderRadius: '4px',
      fontSize: '12px',
      zIndex: 1000,
      backdropFilter: 'blur(10px)'
    }}>
      🚧 开发模式：数据库未连接，部分功能受限
    </div>
  );
};