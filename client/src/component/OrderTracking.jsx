import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from './nav';
import orderStatusService from '../services/orderStatusService'; // ✅ ADD THIS
import '../styles/OrderTracking.css';
import API_BASE_URL from '../config/api';

const OrderTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date()); // ✅ ADD THIS


  useEffect(() => {
    if (orderId) {
      fetchOrderDetails(orderId);
    }
  }, [orderId]);

  // ✅ ADD: Listen for status updates from automation
  useEffect(() => {
    const handleStatusUpdate = (event) => {
      if (event.detail.orderId === orderId) {
        console.log('📦 Order status updated:', event.detail);
        fetchOrderDetails(orderId); // Refresh order details
        setLastUpdated(new Date());
      }
    };

    window.addEventListener('orderStatusUpdated', handleStatusUpdate);

    return () => {
      window.removeEventListener('orderStatusUpdated', handleStatusUpdate);
    };
  }, [orderId]);

  // ✅ ADD: Start automation when order details are loaded
  useEffect(() => {
    if (orderDetails && orderDetails.status !== 'DELIVERED' && orderDetails.status !== 'CANCELLED') {
      // Start automation for orders that are not complete
      orderStatusService.startAutomation(orderId, orderDetails.status);
    }
  }, [orderDetails, orderId]);

  // ✅ ADD: Polling for order status updates
  useEffect(() => {
    // Only poll if order is not delivered/cancelled
    if (!orderDetails || orderDetails.status === 'DELIVERED' || orderDetails.status === 'CANCELLED') return;
    const interval = setInterval(() => {
      fetchOrderDetails(orderId); // Fetch latest status from backend
      setLastUpdated(new Date());
    }, 60000); // Poll every 60 seconds (adjust as needed)
    return () => clearInterval(interval);
  }, [orderDetails, orderId]);

  const fetchOrderDetails = async (id) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const response = await fetch(`${API_BASE_URL}/api/orders/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setOrderDetails(data);
      } else {
        setError('Order not found');
      }
    } catch (error) {
      console.error('Error fetching order:', error);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const getOrderStatus = (status) => {
    const statusMap = {
      'PENDING': { text: 'Order Placed', color: '#fbbf24', step: 1, icon: '📋' },
      'CONFIRMED': { text: 'Confirmed', color: '#3b82f6', step: 2, icon: '✅' },
      'PROCESSING': { text: 'Processing', color: '#8b5cf6', step: 3, icon: '⚙️' },
      'SHIPPED': { text: 'Shipped', color: '#06b6d4', step: 4, icon: '🚚' },
      'OUT_FOR_DELIVERY': { text: 'Out for Delivery', color: '#f59e0b', step: 5, icon: '🛵' },
      'DELIVERED': { text: 'Delivered', color: '#10b981', step: 6, icon: '📦' },
      'CANCELLED': { text: 'Cancelled', color: '#ef4444', step: 0, icon: '❌' }
    };
    return statusMap[status] || { text: status, color: '#6b7280', step: 1, icon: '📋' };
  };

  const trackingSteps = [
    { id: 1, title: 'Order Placed', desc: 'Your order has been placed successfully' },
    { id: 2, title: 'Confirmed', desc: 'Order confirmed and payment processed' },
    { id: 3, title: 'Processing', desc: 'Your order is being prepared' },
    { id: 4, title: 'Shipped', desc: 'Order has been shipped' },
    { id: 5, title: 'Out for Delivery', desc: 'Order is out for delivery' },
    { id: 6, title: 'Delivered', desc: 'Order delivered successfully' }
  ];

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="tracking-container">
          <div className="loading-message">
            <p>Loading...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="tracking-container">
          <div className="error-message">
            <h2>❌ {error}</h2>
            <button onClick={() => navigate('/my-orders')} className="back-btn">
              Back to Orders
            </button>
          </div>
        </div>
      </>
    );
  }

  const currentStatus = getOrderStatus(orderDetails?.status);
  const isAutomationActive = orderStatusService.getAutomationStatus(orderId); // ✅ ADD THIS

  return (
    <>
      <Navbar />
      <div className="tracking-container">

        {/* ✅ UPDATED: Header with automation indicator */}
        <div className="tracking-header">
          <div className="header-content">
            <div className="header-top">
              <button onClick={() => navigate('/my-orders')} className="back-button">
                ← Back to Orders
              </button>
              {isAutomationActive && (
                <div className="automation-status">
                  🤖 Auto-updating
                </div>
              )}
            </div>
            <h1>Track Your Order</h1>
            <div className="order-info">
              <span className="order-id">Order #{orderDetails?.id}</span>
              <span className="order-date">
                Placed: {new Date(orderDetails?.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* ✅ UPDATED: Status card with icons */}
        <div className="current-status-card">
          <div className="status-icon" style={{ backgroundColor: currentStatus.color }}>
            {currentStatus.icon}
          </div>
          <div className="status-info">
            <h2>{currentStatus.text}</h2>
            <p>Expected delivery: {orderDetails?.expectedDelivery || 'TBD'}</p>
            <p className="last-updated">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          </div>
          <div className="status-badge" style={{ backgroundColor: currentStatus.color }}>
            {currentStatus.text}
          </div>
        </div>

        {/* ✅ NEW: Email Notification Banner */}
        <div className="email-notification-banner">
          <div className="notification-icon">
            <span className="icon-envelope">📧</span>
            <span className="icon-bell">🔔</span>
          </div>
          <div className="notification-content">
            <h3>📬 Stay Updated!</h3>
            <p>
              We'll send you real-time email notifications at every step of your order journey.
              From confirmation to delivery, you'll never miss an update!
            </p>
            <div className="notification-features">
              <span className="feature-tag">✓ Instant Updates</span>
              <span className="feature-tag">✓ Delivery Alerts</span>
              <span className="feature-tag">✓ Status Changes</span>
            </div>
          </div>
        </div>

        {/* ✅ ADD: Progress Bar */}
        <div className="progress-container">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${(currentStatus.step / 6) * 100}%` }}
            ></div>
          </div>
          <span className="progress-text">
            {currentStatus.step}/6 Steps Complete
          </span>
        </div>

        {/* ✅ EXISTING: Timeline (no changes) */}
        <div className="tracking-timeline">
          <h3>Order Progress</h3>
          <div className="timeline">
            {trackingSteps.map((step) => {
              const isCompleted = step.id <= currentStatus.step;
              const isCurrent = step.id === currentStatus.step;

              return (
                <div
                  key={step.id}
                  className={`timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
                >
                  <div className="step-icon">
                    {isCompleted ? '✓' : step.id}
                  </div>
                  <div className="step-content">
                    <h4>{step.title}</h4>
                    <p>{step.desc}</p>
                    {isCurrent && (
                      <span className="current-label">Current Status</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* NEW: Contact Support button */}
        <button
          className="contact-support-btn"
          onClick={() => navigate('/customer-support')}
        >
          📞 Contact Support
        </button>
      </div>
    </>
  );
};

export default OrderTracking;