import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { TrendingUp, Package, ShoppingCart, Users, Bell, Settings } from 'lucide-react';
import '../styles/Sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Define menu items
  const menuItems = [
    { name: 'dashboard', icon: TrendingUp, label: 'Dashboard' },
    { name: 'products', icon: Package, label: 'Products' },
    { name: 'orders', icon: ShoppingCart, label: 'Orders' },
    { name: 'users', icon: Users, label: 'Users' },
    { name: 'notifications', icon: Bell, label: 'Notifications' },
    { name: 'settings', icon: Settings, label: 'Settings' },
  ];

  // Get active tab from current URL
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('/dashboard')) return 'dashboard';
    if (path.includes('/products')) return 'products';
    if (path.includes('/orders')) return 'orders';
    if (path.includes('/users')) return 'users';
    if (path.includes('/notifications')) return 'notifications';
    if (path.includes('/settings')) return 'settings';
    return 'dashboard';
  };

  const activeTab = getActiveTab();

  // Handle navigation
  const handleTabClick = (tabName) => {
    console.log('Navigating to:', tabName);
    navigate(`/${tabName}`);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-content">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="logo-icon">📋</span>
            <h2 className="logo-text">Admin Panel</h2>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.name;
            
            return (
              <button
                key={item.name}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleTabClick(item.name)}
              >
                <Icon className="nav-icon" size={20} />
                <span className="nav-text">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;