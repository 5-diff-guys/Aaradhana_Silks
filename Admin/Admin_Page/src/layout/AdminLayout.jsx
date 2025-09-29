import React from 'react';
import Sidebar from '../shared/Sidebar';
import Header from '../shared/Header';
import { Bell, Users, Package, ShoppingCart, Settings, TrendingUp } from 'lucide-react';

const AdminLayout = ({ activeTab, setActiveTab, children }) => {
  const menuItems = [
    { name: 'dashboard', icon: TrendingUp },
    { name: 'products', icon: Package },
    { name: 'orders', icon: ShoppingCart },
    { name: 'users', icon: Users },
    { name: 'notifications', icon: Bell },
    { name: 'settings', icon: Settings },
  ];

  return (
    <div className="admin-layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} menuItems={menuItems} />
      <div className="main-content-wrapper">
        <Header />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;