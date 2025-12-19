import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const WrapContext = createContext();

export const useWrap = () => {
  const context = useContext(WrapContext);
  if (!context) {
    throw new Error('useWrap must be used within a WrapProvider');
  }
  return context;
};

export const WrapProvider = ({ children }) => {
  const [currentWrap, setCurrentWrap] = useState(null);
  const [wraps, setWraps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);

  // 创建新的wrap（支持匿名）
  const createWrap = async (wrapData, anonymous = false) => {
    try {
      setLoading(true);
      
      let response;
      if (anonymous) {
        response = await axios.post('/api/anonymous/designs', wrapData);
        setIsAnonymous(true);
        setCurrentWrap(response.data.design);
        toast.success('临时设计创建成功！');
        return { success: true, wrap: response.data.design };
      } else {
        response = await axios.post('/api/wraps', wrapData);
        const newWrap = response.data.wrap;
        setCurrentWrap(newWrap);
        setWraps(prev => [newWrap, ...prev]);
        toast.success('Wrap创建成功！');
        return { success: true, wrap: newWrap };
      }
    } catch (error) {
      const message = error.response?.data?.message || '创建失败';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // 获取用户的wraps
  const fetchMyWraps = async (page = 1, limit = 10) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/wraps/my?page=${page}&limit=${limit}`);
      setWraps(response.data.wraps);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || '获取Wraps失败';
      toast.error(message);
      return { wraps: [], pagination: null };
    } finally {
      setLoading(false);
    }
  };

  // 获取单个wrap
  const fetchWrap = async (wrapId) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/wraps/${wrapId}`);
      const wrap = response.data;
      setCurrentWrap(wrap);
      return wrap;
    } catch (error) {
      const message = error.response?.data?.message || '获取Wrap失败';
      toast.error(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // 上传表面图片（支持匿名）
  const uploadSurface = async (wrapId, surfaceName, imageFile, options = {}) => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('surfaceName', surfaceName);
      
      if (options.position) {
        formData.append('position', JSON.stringify(options.position));
      }
      if (options.scale) {
        formData.append('scale', JSON.stringify(options.scale));
      }
      if (options.rotation !== undefined) {
        formData.append('rotation', options.rotation);
      }
      if (options.opacity !== undefined) {
        formData.append('opacity', options.opacity);
      }

      let response;
      const apiPath = isAnonymous ? 
        `/api/anonymous/designs/${wrapId}/surfaces` : 
        `/api/wraps/${wrapId}/surfaces`;

      response = await axios.post(apiPath, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // 更新当前wrap的表面数据
      const wrapIdField = isAnonymous ? 'id' : '_id';
      if (currentWrap && currentWrap[wrapIdField] === wrapId) {
        const updatedSurfaces = [...currentWrap.surfaces];
        const existingIndex = updatedSurfaces.findIndex(s => s.name === surfaceName);
        
        if (existingIndex >= 0) {
          updatedSurfaces[existingIndex] = response.data.surface;
        } else {
          updatedSurfaces.push(response.data.surface);
        }
        
        setCurrentWrap({
          ...currentWrap,
          surfaces: updatedSurfaces
        });
      }

      toast.success('表面图片上传成功！');
      return { success: true, surface: response.data.surface };
    } catch (error) {
      const message = error.response?.data?.message || '上传失败';
      toast.error(message);
      return { success: false, message };
    }
  };

  // 更新wrap信息
  const updateWrap = async (wrapId, updates) => {
    try {
      const response = await axios.put(`/api/wraps/${wrapId}`, updates);
      const updatedWrap = response.data.wrap;
      
      if (currentWrap && currentWrap._id === wrapId) {
        setCurrentWrap(updatedWrap);
      }
      
      setWraps(prev => prev.map(wrap => 
        wrap._id === wrapId ? updatedWrap : wrap
      ));
      
      toast.success('Wrap更新成功！');
      return { success: true, wrap: updatedWrap };
    } catch (error) {
      const message = error.response?.data?.message || '更新失败';
      toast.error(message);
      return { success: false, message };
    }
  };

  // 删除wrap
  const deleteWrap = async (wrapId) => {
    try {
      await axios.delete(`/api/wraps/${wrapId}`);
      
      if (currentWrap && currentWrap._id === wrapId) {
        setCurrentWrap(null);
      }
      
      setWraps(prev => prev.filter(wrap => wrap._id !== wrapId));
      
      toast.success('Wrap删除成功！');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || '删除失败';
      toast.error(message);
      return { success: false, message };
    }
  };

  // 保存匿名设计（需要登录）
  const saveAnonymousDesign = async (designId) => {
    try {
      const response = await axios.post(`/api/anonymous/designs/${designId}/save`);
      
      if (response.data.requireLogin) {
        return { success: false, requireLogin: true, message: '需要登录后保存' };
      }
      
      toast.success('设计保存成功！');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || '保存失败';
      toast.error(message);
      return { success: false, message };
    }
  };

  // 获取匿名设计
  const fetchAnonymousDesign = async (designId) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/anonymous/designs/${designId}`);
      const design = response.data;
      setCurrentWrap(design);
      setIsAnonymous(true);
      return design;
    } catch (error) {
      const message = error.response?.data?.message || '获取设计失败';
      toast.error(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // 清除当前wrap
  const clearCurrentWrap = () => {
    setCurrentWrap(null);
    setIsAnonymous(false);
  };

  const value = {
    currentWrap,
    wraps,
    loading,
    isAnonymous,
    createWrap,
    fetchMyWraps,
    fetchWrap,
    fetchAnonymousDesign,
    uploadSurface,
    updateWrap,
    deleteWrap,
    saveAnonymousDesign,
    clearCurrentWrap,
    setCurrentWrap
  };

  return (
    <WrapContext.Provider value={value}>
      {children}
    </WrapContext.Provider>
  );
};