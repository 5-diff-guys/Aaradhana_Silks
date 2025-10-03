import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLogin from './component/admin/Auth/AdminLogin';
import AdminLayout from './layout/AdminLayout';
import Dashboard from './component/admin/Dashboard/Dashboard';
import ProductManagement from './component/admin/Products/ProductManagement';
import OrderManagement from './component/admin/Orders/OrderManagement';
import UserManagement from './component/admin/Users/UserManagement';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  const admin = localStorage.getItem('admin');
  
  if (!token || !admin) {
    return <Navigate to="/login" replace />;
  }
  
  try {
    const adminData = JSON.parse(admin);
    if (!adminData || !adminData.email) {
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
      return <Navigate to="/login" replace />;
    }
  } catch (error) {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<AdminLogin />} />
        
        <Route path="/*" element={
          <PrivateRoute>
            <AdminLayout>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/products" element={<ProductManagement />} />
                <Route path="/orders" element={<OrderManagement />} />
                <Route path="/users" element={<UserManagement />} />
              </Routes>
            </AdminLayout>
          </PrivateRoute>
        } />
      </Routes>
    </Router>
  );
};

export default App;