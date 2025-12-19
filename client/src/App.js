import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WrapProvider } from './contexts/WrapContext';
import Navbar from './components/Layout/Navbar';
import Home from './pages/Home';
import Designer from './pages/Designer';
import Gallery from './pages/Gallery';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import { DevModeNotice } from './utils/devMode';

function App() {
  return (
    <AuthProvider>
      <WrapProvider>
        <div className="App">
          <Navbar />
          <DevModeNotice />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/designer" element={<Designer />} />
              <Route path="/designer/:wrapId" element={<Designer />} />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>
        </div>
      </WrapProvider>
    </AuthProvider>
  );
}

export default App;