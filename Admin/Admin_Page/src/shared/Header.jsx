import React from 'react';
import '../styles/Header.css';

const Header = ({ onLogout, toggleSidebar }) => {
  const adminEmail = localStorage.getItem('adminEmail') || 'admin@gmail.com';
  const adminName = localStorage.getItem('adminName') || 'Admin';

  return (
    <header className="admin-header">
      <div className="header-left">
        <button className="menu-toggle" onClick={toggleSidebar}>
          ☰
        </button>
        <h1>Admin Dashboard</h1>
      </div>

      <div className="header-right">
        <div className="admin-info">
          <span className="admin-name">{adminName}</span>
          <span className="admin-email">{adminEmail}</span>
        </div>
        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;