import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../shared/Sidebar';
import Header from '../shared/Header';
import '../styles/AdminLayout.css';

const AdminLayout = () => {
  const navigate = useNavigate();

  // ✅ Logout function
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminEmail');
      console.log('✅ Admin logged out');
      navigate('/admin/login');
    }
  };

  return (
    <div className="admin-layout">
      <Sidebar onLogout={handleLogout} />
      <div className="admin-main">
        <Header onLogout={handleLogout} />
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;