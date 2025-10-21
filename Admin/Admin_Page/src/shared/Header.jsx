import React from 'react';
import '../styles/Header.css';

const Header = ({ onLogout }) => {
  const adminEmail = localStorage.getItem('adminEmail') || 'Admin';

  return (
    <header className="admin-header">
      <div className="header-left">
        <h2>Admin Dashboard</h2>
      </div>
      <div className="header-right">
        <span className="admin-info">👤 {adminEmail}</span>
        <button onClick={onLogout} className="logout-btn">
          🚪 Logout
        </button>
      </div>
    </header>
  );
};

export default Header;