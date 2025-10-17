import React from 'react';
import '../styles/Header.css';

const Header = () => {
  return (
    <header className="admin-header">
      <div className="header-content">
        <div className="header-title">Admin Panel</div>
        <div className="header-right">
          <div className="notification-icon">
            {/* Notification icon SVG or component */}
            <span className="notification-badge">3</span>
          </div>
          <div className="user-info">
            <div className="user-avatar">A</div>
            <span className="user-name">Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;