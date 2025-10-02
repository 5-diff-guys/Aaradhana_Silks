/* filepath: src/components/MyOrders.jsx */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/MyOrders.css';

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchUserOrders();
    }, []);

    const fetchUserOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user'));
            
            console.log('Fetching orders for user:', user?.id);
            
            if (!user || !user.id) {
                console.error('User not found');
                setLoading(false);
                return;
            }

            const response = await fetch(`http://localhost:8089/api/orders/user/${user.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const ordersData = await response.json();
                console.log('Full orders data received:', ordersData);
                setOrders(ordersData || []);
            } else {
                console.error('Failed to fetch orders:', response.status);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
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
        if (order.paymentMethod === 'COD' || order.paymentMethod === 'CASH_ON_DELIVERY') {
            return 'Cash on Delivery';
        }
        if (order.paymentMethod === 'ONLINE') {
            return 'Online Payment';
        }
        return 'Cash on Delivery';
    };

    const getPaymentStatus = (order) => {
        if (order.paymentStatus) {
            return order.paymentStatus.toUpperCase();
        }
        if (order.paymentMethod === 'COD' || order.paymentMethod === 'CASH_ON_DELIVERY') {
            return 'PENDING';
        }
        return 'COMPLETED';
    };

    // Get items count for summary
    const getItemsCount = (order) => {
        const items = order.items || order.orderItems || [];
        const count = items.length;
        
        if (count === 0) {
            return 'No items';
        } else if (count === 1) {
            return '1 item';
        } else {
            return `${count} items`;
        }
    };

    const getOrderTotal = (order) => {
        return order.total || order.totalAmount || 0;
    };

    if (loading) {
        return (
            <div className="my-orders-container">
                <div className="loading">Loading your orders...</div>
            </div>
        );
    }

    return (
        <div className="my-orders-container">
            {/* Header */}
            <div className="orders-header">
                <h1>My Orders</h1>
                <button 
                    className="continue-shopping-btn"
                    onClick={() => navigate('/home')}
                >
                    ← CONTINUE SHOPPING
                </button>
            </div>

            {/* Orders List */}
            <div className="orders-list">
                {orders.length === 0 ? (
                    <div className="no-orders">
                        <h3>No orders found</h3>
                        <p>You haven't placed any orders yet.</p>
                        <button 
                            className="start-shopping-btn"
                            onClick={() => navigate('/home')}
                        >
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    orders.map((order) => {
                        return (
                            <div key={order.id} className="order-card-summary">
                                {/* Order Header */}
                                <div className="order-summary-header">
                                    <h3 className="order-id-blue">Order ID: {order.id}</h3>
                                    <span className="order-date-gray">{formatDate(order.createdAt)}</span>
                                </div>

                                {/* Order Total */}
                                <div className="order-total-large">
                                    <h2>₹{getOrderTotal(order)}</h2>
                                </div>

                                {/* Status Badges */}
                                <div className="status-badges-row">
                                    <span className="status-confirmed">CONFIRMED</span>
                                    <span className={`payment-status ${getPaymentStatus(order).toLowerCase()}`}>
                                        PAYMENT: {getPaymentStatus(order)}
                                    </span>
                                </div>

                                {/* Payment Method */}
                                <div className="payment-method-section">
                                    <strong>Payment:</strong> {getPaymentMethod(order)}
                                    {(order.paymentMethod === 'COD' || order.paymentMethod === 'CASH_ON_DELIVERY') && (
                                        <div className="cod-payment-note">
                                            💰 Pay ₹{getOrderTotal(order)} on delivery
                                        </div>
                                    )}
                                </div>

                                {/* Items Section - Show items count */}
                                <div className="items-section-summary">
                                    <strong>Items:</strong>
                                    <div className="items-count">
                                        {getItemsCount(order)}
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="order-actions-row">
                                    <button 
                                        className="view-details-btn-blue"
                                        onClick={() => navigate(`/order-details/${order.id}`)}
                                    >
                                        VIEW DETAILS
                                    </button>
                                    <button 
                                        className="track-order-btn-green"
                                        onClick={() => navigate(`/order-details/${order.id}`)}
                                    >
                                        TRACK ORDER
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default MyOrders;