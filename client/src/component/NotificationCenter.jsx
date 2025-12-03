import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './nav';
import '../styles/NotificationCenter.css';

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      // Simulate API call with mock data
      const mockNotifications = [
        {
          id: 1,
          type: 'order',
          title: 'Order Shipped',
          message: 'Your order #KS1759600786807 has been shipped and is on its way!',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          read: false,
          icon: '📦',
          action: '/track/KS1759600786807'
        },
        {
          id: 2,
          type: 'promotion',
          title: 'Flash Sale Alert',
          message: 'Up to 50% off on electronics! Limited time offer.',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
          read: false,
          icon: '🔥',
          action: '/flash-sales'
        },
        {
          id: 3,
          type: 'order',
          title: 'Order Delivered',
          message: 'Your order #KS1759600786806 has been delivered successfully.',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
          read: true,
          icon: '✅',
          action: '/order/KS1759600786806'
        },
        {
          id: 4,
          type: 'account',
          title: 'Profile Updated',
          message: 'Your profile information has been updated successfully.',
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          read: true,
          icon: '👤',
          action: '/my-profile'
        },
        {
          id: 5,
          type: 'promotion',
          title: 'New Products Added',
          message: 'Check out our latest collection of trending products!',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          read: true,
          icon: '🆕',
          action: '/products'
        }
      ];
      
      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const deleteNotification = (notificationId) => {
    setNotifications(prev =>
      prev.filter(notification => notification.id !== notificationId)
    );
  };

  const clearAllNotifications = () => {
    if (window.confirm('Are you sure you want to clear all notifications?')) {
      setNotifications([]);
    }
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    if (notification.action) {
      navigate(notification.action);
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notification.read;
    return notification.type === filter;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const formatTime = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="notification-center-container">
          <div className="loading">Loading notifications...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="notification-center-container">
        <div className="notifications-header">
          <div className="header-left">
            <h1>🔔 Notifications</h1>
            {unreadCount > 0 && (
              <span className="unread-badge">{unreadCount} unread</span>
            )}
          </div>
          <div className="header-actions">
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} className="mark-all-read-btn">
                Mark all as read
              </button>
            )}
            <button onClick={clearAllNotifications} className="clear-all-btn">
              Clear all
            </button>
          </div>
        </div>

        <div className="notification-filters">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => setFilter('unread')}
          >
            Unread ({unreadCount})
          </button>
          <button 
            className={`filter-btn ${filter === 'order' ? 'active' : ''}`}
            onClick={() => setFilter('order')}
          >
            Orders
          </button>
          <button 
            className={`filter-btn ${filter === 'promotion' ? 'active' : ''}`}
            onClick={() => setFilter('promotion')}
          >
            Promotions
          </button>
          <button 
            className={`filter-btn ${filter === 'account' ? 'active' : ''}`}
            onClick={() => setFilter('account')}
          >
            Account
          </button>
        </div>

        <div className="notifications-list">
          {filteredNotifications.length === 0 ? (
            <div className="no-notifications">
              <div className="no-notifications-icon">🔕</div>
              <h3>No notifications</h3>
              <p>You're all caught up! New notifications will appear here.</p>
            </div>
          ) : (
            filteredNotifications.map(notification => (
              <div 
                key={notification.id}
                className={`notification-card ${!notification.read ? 'unread' : ''}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="notification-icon">
                  {notification.icon}
                </div>
                <div className="notification-content">
                  <div className="notification-header">
                    <h3>{notification.title}</h3>
                    <span className="notification-time">
                      {formatTime(notification.timestamp)}
                    </span>
                  </div>
                  <p>{notification.message}</p>
                  <div className="notification-type">
                    <span className={`type-badge ${notification.type}`}>
                      {notification.type.charAt(0).toUpperCase() + notification.type.slice(1)}
                    </span>
                  </div>
                </div>
                <div className="notification-actions">
                  {!notification.read && (
                    <div className="unread-dot"></div>
                  )}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notification.id);
                    }}
                    className="delete-notification-btn"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationCenter;