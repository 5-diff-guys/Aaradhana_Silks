import React from 'react';
import '../../../styles/NotificationCenter.css';

const NotificationCenter = () => (
  <div>
    <h2 className="page-title">Notifications</h2>
    <div className="notification-list">
      <div className="notification-item unread">
        <div className="notification-content">
          <div className="notification-info">
            <span className="notification-icon">🔔</span>
            <span className="notification-text">New order received</span>
          </div>
          <span className="notification-time">2 min ago</span>
        </div>
      </div>
      {/* Add more notifications as needed */}
    </div>
  </div>
);

export default NotificationCenter;