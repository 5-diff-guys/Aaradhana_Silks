import React, { useEffect, useState } from 'react';
import '../../../styles/Dashboard.css';
import ADMIN_API_BASE_URL from '../../../config/api';

const admin = JSON.parse(localStorage.getItem('admin'));

const Dashboard = () => {
  const [showProfile, setShowProfile] = useState(false);
  const [stats, setStats] = useState({
    revenue: 0,
    products: 0,
    users: 0,
    orders: 0,
  });

  useEffect(() => {
    fetch(`${ADMIN_API_BASE_URL}/api/dashboard/stats`)
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(() => { });
  }, []);

  return (
    <div>
      {/* Top bar */}
      <div className="top-bar">
        <div className="logo-title">
          <img
            src="/logo.jpg" // Change to your logo path if needed
            alt="Logo"
            className="logo-img"
          />
          <h2 className="admin-title">Admin Panel</h2>
        </div>
        <div
          className="admin-profile-trigger"
          onClick={() => setShowProfile(!showProfile)}
        >
          <div className="admin-avatar">
            {admin?.name?.[0] || 'A'}
          </div>
          <span className="admin-name">{admin?.name || 'Admin'}</span>
        </div>
      </div>

      {/* Profile modal */}
      {showProfile && (
        <div className="profile-modal">
          <h3>Admin Profile</h3>
          <p><strong>Name:</strong> {admin?.name}</p>
          <p><strong>Email:</strong> {admin?.email}</p>
          <button className="close-btn" onClick={() => setShowProfile(false)}>Close</button>
        </div>
      )}

      {/* Dashboard content */}
      <div className="dashboard-content">
        <h2>Dashboard</h2>

        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="stat-content">
              <div className="stat-info">
                <h3>Total Revenue</h3>
                <p>${stats.revenue}</p>
              </div>
              <span className="stat-icon"></span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-content">
              <div className="stat-info">
                <h3>Products</h3>
                <p>{stats.products}</p>
              </div>
              <span className="stat-icon"></span>
            </div>
          </div>
          <div className="stat-card green">
            <div className="stat-content">
              <div className="stat-info">
                <h3>Users</h3>
                <p>{stats.users}</p>
              </div>
              <span className="stat-icon"></span>
            </div>
          </div>
          <div className="stat-card orange">
            <div className="stat-content">
              <div className="stat-info">
                <h3>Total Orders</h3>
                <p>{stats.orders}</p>
              </div>
              <span className="stat-icon"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;