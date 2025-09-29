import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './layout/AdminLayout';
import Dashboard from './component/admin/Dashboard/Dashboard';
import ProductManagement from './component/admin/Products/ProductManagement';
import OrderManagement from './component/admin/Orders/OrderManagement';
import UserManagement from './component/admin/Users/UserManagement';
import NotificationCenter from './component/admin/Notifications/NotificationCenter';
import SystemSettings from './component/admin/Settings/SystemSettings';
import AdminLogin from './component/admin/Auth/AdminLogin';
import './App.css';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <ProductManagement />;
      case 'orders':
        return <OrderManagement />;
      case 'users':
        return <UserManagement />;
      case 'notifications':
        return <NotificationCenter />;
      case 'settings':
        return <SystemSettings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<AdminLogin />} />
        <Route path="/dashboard" element={
          <PrivateRoute>
            <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab}>
              {renderContent()}
            </AdminLayout>
          </PrivateRoute>
        } />
        {/* Add other routes here */}
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
};

export default App;