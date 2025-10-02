/* filepath: src/components/OrderDetails.jsx */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/OrderDetails.css';

const OrderDetails = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrderDetails();
    }, [orderId]);

    const fetchOrderDetails = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8089/api/orders/${orderId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const orderData = await response.json();
                console.log('Order details:', orderData);
                setOrder(orderData);
            } else {
                console.error('Failed to fetch order details');
            }
        } catch (error) {
            console.error('Error fetching order details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async () => {
        if (window.confirm('Are you sure you want to cancel this order?')) {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://localhost:8089/api/admin/orders/${orderId}/update-status`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ status: 'CANCELLED' })
                });

                if (response.ok) {
                    alert('Order cancelled successfully!');
                    navigate('/my-orders');
                } else {
                    alert('Failed to cancel order');
                }
            } catch (error) {
                console.error('Error cancelling order:', error);
                alert('Error cancelling order');
            }
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const getPaymentMethod = (order) => {
        if (order.paymentMethod === 'CASH_ON_DELIVERY') {
            return 'Cash on Delivery (COD)';
        }
        return 'Online Payment';
    };

    const getPaymentStatus = (order) => {
        if (order.paymentStatus) {
            return order.paymentStatus.toUpperCase();
        }
        if (order.paymentMethod === 'CASH_ON_DELIVERY') {
            return 'PENDING';
        }
        return 'COMPLETED';
    };

    const getOrderItems = (order) => {
        const items = order.items || order.orderItems || [];
        return items;
    };

    if (loading) {
        return (
            <div className="order-details-container">
                <div className="loading">Loading order details...</div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="order-details-container">
                <div className="error">Order not found</div>
                <button onClick={() => navigate('/my-orders')} className="back-btn">
                    ← Back to My Orders
                </button>
            </div>
        );
    }

    const items = getOrderItems(order);

    return (
        <div className="order-details-container">
            {/* Header */}
            <div className="order-details-header">
                <button className="back-btn" onClick={() => navigate('/my-orders')}>
                    ← Back to My Orders
                </button>
                <h1>Order Details</h1>
            </div>

            {/* Order Details Card */}
            <div className="order-details-card">
                {/* Order Header */}
                <div className="order-header">
                    <div className="order-info">
                        <h2 className="order-id">Order ID: {order.id}</h2>
                        <p className="order-date">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="order-total">
                        <h3>₹{order.total || order.totalAmount}</h3>
                    </div>
                </div>

                {/* Status Badges */}
                <div className="status-badges">
                    <span className={`status-badge ${order.status?.toLowerCase() || 'confirmed'}`}>
                        {order.status || 'CONFIRMED'}
                    </span>
                    <span className={`payment-badge ${getPaymentStatus(order).toLowerCase()}`}>
                        PAYMENT: {getPaymentStatus(order)}
                    </span>
                </div>

                {/* Payment Method */}
                <div className="details-section">
                    <h4>Payment Method:</h4>
                    <div className="payment-method-info">
                        <span className="payment-text">{getPaymentMethod(order)}</span>
                        {order.paymentMethod === 'CASH_ON_DELIVERY' && (
                            <span className="cod-note">💰 Pay ₹{order.total || order.totalAmount} on delivery</span>
                        )}
                    </div>
                </div>

                {/* Items Section */}
                <div className="details-section">
                    <h4>Items:</h4>
                    <div className="items-list">
                        {items.length === 0 ? (
                            <p className="no-items">No items found</p>
                        ) : (
                            items.map((item, index) => (
                                <div key={index} className="item-card">
                                    <div className="item-image">
                                        {/* Placeholder image - you can add actual product images here */}
                                        <div className="image-placeholder">
                                            <span>📦</span>
                                        </div>
                                    </div>
                                    <div className="item-details">
                                        <h5 className="item-name">
                                            {item.productName || `Product ${item.productId}`}
                                        </h5>
                                        {item.size && (
                                            <p className="item-size">Size: {item.size}</p>
                                        )}
                                        <div className="item-pricing">
                                            <span className="item-qty">Qty: {item.quantity}</span>
                                            <span className="item-price">₹{item.price}</span>
                                            <span className="item-total">
                                                Total: ₹{(item.quantity * item.price).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Shipping Information */}
                <div className="details-section">
                    <h4>Shipping Information:</h4>
                    <div className="shipping-card">
                        <div className="shipping-row">
                            <strong>Name:</strong>
                            <span>{order.customerName || 'Not provided'}</span>
                        </div>
                        <div className="shipping-row">
                            <strong>Email:</strong>
                            <span>{order.customerEmail || 'Not provided'}</span>
                        </div>
                        <div className="shipping-row">
                            <strong>Phone:</strong>
                            <span>{order.customerPhone || 'Not provided'}</span>
                        </div>
                        <div className="shipping-row">
                            <strong>Address:</strong>
                            <span>{order.shippingAddress || 'Not provided'}</span>
                        </div>
                    </div>
                </div>

                {/* Order Summary */}
                <div className="details-section">
                    <h4>Order Summary:</h4>
                    <div className="order-summary">
                        <div className="summary-row">
                            <span>Subtotal:</span>
                            <span>₹{order.total || order.totalAmount}</span>
                        </div>
                        <div className="summary-row">
                            <span>Shipping:</span>
                            <span>Free</span>
                        </div>
                        <div className="summary-row total-row">
                            <strong>Total:</strong>
                            <strong>₹{order.total || order.totalAmount}</strong>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="order-actions">
                    {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                        <button className="cancel-btn" onClick={handleCancelOrder}>
                            CANCEL ORDER
                        </button>
                    )}
                    <button className="track-btn" onClick={() => alert('Tracking feature coming soon!')}>
                        TRACK ORDER
                    </button>
                    <button className="print-btn" onClick={() => window.print()}>
                        PRINT INVOICE
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OrderDetails;