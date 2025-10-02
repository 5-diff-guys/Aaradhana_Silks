import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/OrderConfirmation.css';

const OrderConfirmation = ({ orderData, onClose }) => {
    const navigate = useNavigate();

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

    const handleViewDetails = () => {
        onClose();
        navigate(`/order-details/${orderData.orderId}`);
    };

    const handleTrackOrder = () => {
        onClose();
        navigate(`/order-details/${orderData.orderId}`);
    };

    if (!orderData) return null;

    return (
        <div className="order-confirmation-overlay">
            <div className="order-confirmation-modal">
                <div className="confirmation-header">
                    <h2>Order Placed Successfully!</h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <div className="order-summary-card">
                    <div className="order-header">
                        <h3 className="order-id">Order ID: {orderData.orderId}</h3>
                        <span className="order-date">{formatDate(new Date())}</span>
                    </div>

                    <div className="order-total">
                        <h3>₹{orderData.totalAmount}</h3>
                    </div>

                    <div className="status-badges">
                        <span className="status-badge confirmed">CONFIRMED</span>
                        <span className="payment-badge pending">PAYMENT: PENDING</span>
                    </div>

                    <div className="payment-info">
                        <strong>Payment: </strong>
                        <span>{getPaymentMethodDisplay(orderData)}</span>
                        {orderData.paymentMethod === 'COD' && (
                            <div className="cod-note">
                                💰 Pay ₹{orderData.totalAmount} on delivery
                            </div>
                        )}
                    </div>

                    <div className="items-summary">
                        <strong>Items:</strong>
                        {orderData.orderItems && orderData.orderItems.map((item, index) => (
                            <div key={index} className="item-summary">
                                {item.productName} ({item.selectedSize || 'S'}) - Qty: {item.quantity}
                            </div>
                        ))}
                    </div>

                    <div className="shipping-summary">
                        <strong>Shipping to:</strong>
                        <p>{orderData.customerName}, {orderData.shippingAddress}</p>
                    </div>

                    <div className="confirmation-actions">
                        <button className="view-details-btn" onClick={handleViewDetails}>
                            VIEW DETAILS
                        </button>
                        <button className="track-order-btn" onClick={handleTrackOrder}>
                            TRACK ORDER
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmation;