import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from './nav';
import '../styles/OrderConfirmation.css';

const OrderConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    const order = location.state?.order;
    if (order) {
      setOrderData(order);
    } else {
      // Redirect if no order data
      navigate('/my-orders');
    }
  }, [location, navigate]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getPaymentMethodDisplay = (order) => {
    if (order.paymentMethod === 'COD') return 'Cash on Delivery';
    if (order.paymentMethod === 'ONLINE') return 'Online Payment';
    return order.paymentMethod || 'Cash on Delivery';
  };

  if (!orderData) {
    return (
      <>
        <Navbar />
        <div className="loading">Loading order confirmation...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="order-confirmation-container">
        <div className="confirmation-card">
          <div className="success-icon">✅</div>
          <h1>Order Placed Successfully!</h1>
          <p>Thank you for your order. We'll send you a confirmation email shortly.</p>
          
          <div className="order-summary">
            <h3>Order Details</h3>
            <div className="order-info">
              <p><strong>Order ID:</strong> {orderData.id}</p>
              <p><strong>Total Amount:</strong> ₹{orderData.total}</p>
              <p><strong>Payment Method:</strong> {orderData.paymentMethod}</p>
              <p><strong>Estimated Delivery:</strong> 3-5 business days</p>
            </div>
          </div>
          
          <div className="action-buttons">
            <button onClick={() => navigate('/my-orders')} className="track-btn">
              📦 View My Orders
            </button>
            <button onClick={() => navigate('/home')} className="continue-btn">
              🛍️ Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderConfirmation;