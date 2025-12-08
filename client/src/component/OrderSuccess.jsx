/* filepath: d:\Thiranity\Kovai_stories\frontend\kovai_stories\src\components\OrderSuccess.jsx */
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import '../styles/OrderSuccess.css';

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(() => {
    const details = location.state?.orderDetails || JSON.parse(localStorage.getItem('lastOrder') || 'null');
    if (!details) {
      navigate('/');
      return;
    }
    setOrderDetails(details);
    setTimeout(() => {
      localStorage.removeItem('lastOrder');
    }, 1000);
  }, [location, navigate]);

  if (!orderDetails) {
    return <div>Loading...</div>;
  }

  return (
    <div className="order-success-container">
      <div className="success-content">
        <div className="success-header">
          <div className="success-icon">✅</div>
          <h1>Order Placed Successfully!</h1>
          <p>Thank you for your order. We'll process it shortly.</p>
        </div>

        <div className="order-card">
          <div className="order-header">
            <h2>Order ID: {orderDetails.orderId}</h2>
            <span className="order-date">{orderDetails.date}</span>
          </div>

          <div className="order-status">
            <span className="status-badge confirmed">CONFIRMED</span>
            <span className="status-badge pending">PAYMENT: PENDING</span>
          </div>

          <div className="order-amount">
            <h3>₹{orderDetails.totalAmount}</h3>
          </div>

          <div className="payment-info">
            <span className="payment-method">Payment: Cash on Delivery</span>
            <span className="payment-note">💰 Pay ₹{orderDetails.totalAmount} on delivery</span>
          </div>

          <div className="order-items">
            <h4>Items:</h4>
            {orderDetails.items.map((item, index) => (
              <div key={index} className="item-summary">
                <img
                  src={item.image || 'https://via.placeholder.com/150'}
                  alt={item.title}
                  className="item-image"
                />
                <div className="item-details">
                  <p>{item.title} ({item.size})</p>
                  <p>Qty: {item.quantity}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="shipping-info">
            <h4>Shipping to:</h4>
            <p>{orderDetails.customerName}</p>
            <p>{orderDetails.shippingAddress}</p>
          </div>

          <div className="order-actions">
            <Link to="/my-orders" className="btn-primary">VIEW DETAILS</Link>
            <button 
              onClick={() => navigate('/my-orders')} 
              className="btn-secondary"
            >
              TRACK ORDER
            </button>
          </div>
        </div>

        <div className="continue-shopping">
          <Link to="/" className="continue-btn">← CONTINUE SHOPPING</Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;