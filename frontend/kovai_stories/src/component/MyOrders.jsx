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
                console.log('Full orders data:', ordersData); // ✅ Debug log
                setOrders(ordersData);
            } else {
                console.error('Failed to fetch orders');
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async (orderId) => {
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
                    fetchUserOrders();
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

    // ✅ FIXED - Proper payment method display
    const getPaymentMethod = (order) => {
        console.log('Payment method:', order.paymentMethod); // Debug
        if (order.paymentMethod === 'CASH_ON_DELIVERY' || order.paymentMethod === 'COD') {
            return 'Cash on Delivery (COD)';
        }
        return 'Online Payment';
    };

    // ✅ FIXED - Proper payment status display
    const getPaymentStatus = (order) => {
        if (order.paymentStatus) {
            return order.paymentStatus.toUpperCase();
        }
        // Fallback logic
        if (order.paymentMethod === 'CASH_ON_DELIVERY') {
            return 'PENDING'; // COD is pending until delivered
        }
        return 'COMPLETED'; // Online payment is completed
    };

    // ✅ FIXED - Better item extraction
    const getOrderItems = (order) => {
        console.log('Order object:', order); // Debug full order
        console.log('Order.items:', order.items); // Debug items
        console.log('Order.orderItems:', order.orderItems); // Debug orderItems
        
        const items = order.items || order.orderItems || [];
        
        if (!items || items.length === 0) {
            return <div className="no-items">No items found in this order</div>;
        }

        return items.map((item, index) => {
            console.log('Individual item:', item); // Debug each item
            
            const name = item.productName || item.title || item.name || `Product ${item.productId || 'Unknown'}`;
            const size = item.size ? ` (${item.size})` : '';
            const quantity = item.quantity || 1;
            const price = item.price || 0;
            
            return (
                <div key={index} className="item-detail">
                    <span className="item-name">{name}{size}</span>
                    <span className="item-qty">Qty: {quantity}</span>
                    <span className="item-price">₹{price}</span>
                </div>
            );
        });
    };

    // ✅ FIXED - Better address handling
    const formatShippingAddress = (order) => {
        console.log('Shipping address:', order.shippingAddress); // Debug
        console.log('Customer name:', order.customerName); // Debug
        
        if (order.shippingAddress && typeof order.shippingAddress === 'string') {
            return order.shippingAddress;
        }
        
        // Build address from parts
        const parts = [];
        if (order.customerName) parts.push(order.customerName);
        if (order.shippingAddress) parts.push(order.shippingAddress);
        
        return parts.join(', ') || 'Address not provided';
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
                            onClick={() => navigate('/')}
                        >
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    orders.map((order) => {
                        console.log('Rendering order:', order); // Debug each order
                        return (
                            <div key={order.id} className="order-card">
                                {/* Order Header */}
                                <div className="order-card-header">
                                    <div className="order-info">
                                        <h3 className="order-id">Order ID: {order.id}</h3>
                                        <p className="order-date">{formatDate(order.createdAt)}</p>
                                    </div>
                                    <div className="order-total">
                                        <h3>₹{order.total || order.totalAmount}</h3>
                                    </div>
                                </div>

                                {/* ✅ FIXED - Status badges with proper payment status */}
                                <div className="status-badges">
                                    <span className={`status-badge ${order.status?.toLowerCase() || 'pending'}`}>
                                        {order.status || 'PENDING'}
                                    </span>
                                    <span className={`payment-badge ${getPaymentStatus(order).toLowerCase()}`}>
                                        PAYMENT: {getPaymentStatus(order)}
                                    </span>
                                </div>

                                {/* Payment Method */}
                                <div className="order-section">
                                    <h4>Payment Method:</h4>
                                    <p>{getPaymentMethod(order)}</p>
                                </div>

                                {/* Items */}
                                <div className="order-section">
                                    <h4>Items:</h4>
                                    <div className="items-container">
                                        {getOrderItems(order)}
                                    </div>
                                </div>

                                {/* ✅ FIXED - Shipping Information with proper data */}
                                <div className="order-section">
                                    <h4>Shipping Information:</h4>
                                    <div className="shipping-details">
                                        <p><strong>Name:</strong> {order.customerName || 'Not provided'}</p>
                                        <p><strong>Email:</strong> {order.customerEmail || 'Not provided'}</p>
                                        <p><strong>Phone:</strong> {order.customerPhone || 'Not provided'}</p>
                                        <p><strong>Address:</strong> {formatShippingAddress(order)}</p>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="order-actions">
                                    {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                                        <button 
                                            className="cancel-btn"
                                            onClick={() => handleCancelOrder(order.id)}
                                        >
                                            CANCEL ORDER
                                        </button>
                                    )}
                                    <button 
                                        className="view-details-btn"
                                        onClick={() => navigate(`/order-details/${order.id}`)}
                                    >
                                        VIEW DETAILS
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