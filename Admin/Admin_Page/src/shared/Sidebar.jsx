import React from 'react';
import { Package } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, menuItems }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-content">
        <div className="flex items-center mb-4">
          <Package size={24} />
          <h1 className="header-title" style={{ marginLeft: 8 }}>Admin Panel</h1>
        </div>
        <ul className="nav-list">
          {menuItems.map(item => (
            <li key={item.name} className="nav-item">
              <button
                onClick={() => setActiveTab(item.name)}
                className={`nav-button${activeTab === item.name ? ' active' : ''}`}
              >
                <item.icon className="nav-icon" />
                <span className="capitalize">{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;