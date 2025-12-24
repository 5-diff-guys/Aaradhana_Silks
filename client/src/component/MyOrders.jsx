/* filepath: src/components/MyOrders.jsx */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import orderStatusService from '../services/orderStatusService'; // ✅ ADD: Import automation service
import '../styles/MyOrders.css';
import API_BASE_URL from '../config/api';

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingOrderId, setCancellingOrderId] = useState(null);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [cancellationReason, setCancellationReason] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchUserOrders();

        // ✅ ADD: Listen for order status updates
        const handleOrderUpdate = (event) => {
            const { orderId, newStatus } = event.detail;
            setOrders(prevOrders =>
                prevOrders.map(order =>
                    order.id === orderId
                        ? { ...order, status: newStatus, updatedAt: new Date().toISOString() }
                        : order
                )
            );
        };

        window.addEventListener('orderStatusUpdated', handleOrderUpdate);

        return () => {
            window.removeEventListener('orderStatusUpdated', handleOrderUpdate);
        };
    }, []);

    // ✅ ADD: Start automation for pending orders after fetch
    useEffect(() => {
        if (orders.length > 0) {
            orders.forEach(order => {
                if (order.status && order.status !== 'DELIVERED' && order.status !== 'CANCELLED') {
                    // Only start if not already running
                    if (!orderStatusService.getAutomationStatus(order.id)) {
                        orderStatusService.startAutomation(order.id, order.status);
                    }
                }
            });
        }
    }, [orders]);

    const fetchUserOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user'));

            if (!user || !user.id) {
                console.error('❌ No user or user.id found in localStorage');
                setLoading(false);
                return;
            }

            const apiUrl = `${API_BASE_URL}/api/orders/user/${user.id}`;

            const response = await fetch(apiUrl, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const ordersData = await response.json();
                console.log('✅ DEBUG - Number of orders:', ordersData?.length);
                setOrders(ordersData || []);
            } else {
                const errorText = await response.text();
                console.error('❌ DEBUG - Error response:', errorText);
            }
        } catch (error) {
            console.error('❌ DEBUG - Fetch error:', error);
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

    // ✅ ADD: Get proper order status with colors
    const getOrderStatus = (status) => {
        const statusMap = {
            'PENDING': { text: 'Order Placed', color: '#fbbf24', bgColor: '#fef3c7' },
            'CONFIRMED': { text: 'Confirmed', color: '#f0f3f7ff', bgColor: '#dbeafe' },
            'PROCESSING': { text: 'Processing', color: '#8b5cf6', bgColor: '#e9d5ff' },
            'SHIPPED': { text: 'Shipped', color: '#06b6d4', bgColor: '#cffafe' },
            'OUT_FOR_DELIVERY': { text: 'Out for Delivery', color: '#f59e0b', bgColor: '#fef3c7' },
            'DELIVERED': { text: 'Delivered', color: '#10b981', bgColor: '#d1fae5' },
            'CANCELLED': { text: 'Cancelled', color: '#ef4444', bgColor: '#fee2e2' }
        };
        return statusMap[status] || { text: 'Confirmed', color: '#3b82f6', bgColor: '#dbeafe' };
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
        // Use totalAmount (BigDecimal) which is set correctly in backend
        if (order.totalAmount) {
            return order.totalAmount;
        }

        // Fallback to total (double)
        if (order.total) {
            return order.total;
        }

        // Last resort: calculate from items
        const items = order.items || order.orderItems || [];
        if (items.length > 0) {
            return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        }

        return 0;
    };

    // ✅ ADD: Check if automation is active for order
    const isAutomationActive = (orderId) => {
        return orderStatusService.getAutomationStatus(orderId);
    };

    // ✅ ADD: Check if order can be returned (delivered and within 30 days)
    const canReturnOrder = (order) => {
        if (order.status !== 'DELIVERED') return false;

        // Check if delivered within last 30 days
        const deliveredDate = new Date(order.updatedAt || order.createdAt);
        const daysSinceDelivery = Math.floor((new Date() - deliveredDate) / (1000 * 60 * 60 * 24));

        return daysSinceDelivery <= 30;
    };

    const openCancelModal = (order) => {
        setSelectedOrder(order);
        setShowCancelModal(true);
        setCancellationReason('');
    };

    const closeCancelModal = () => {
        setShowCancelModal(false);
        setSelectedOrder(null);
        setCancellationReason('');
    };

    const handleCancelOrder = async () => {
        if (!selectedOrder) return;

        if (!cancellationReason.trim()) {
            alert('Please provide a reason for cancellation');
            return;
        }

        setCancellingOrderId(selectedOrder.id);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/orders/${selectedOrder.id}/cancel`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ reason: cancellationReason })
            });

            const data = await response.json();

            if (data.success) {
                alert('Order cancelled successfully!');
                fetchUserOrders();
                closeCancelModal();
            } else {
                alert(data.message || 'Failed to cancel order');
            }
        } catch (error) {

            alert('Error cancelling order. Please try again.');
        } finally {
            setCancellingOrderId(null);
        }
    };

    const canCancelOrder = (status) => {
        const cancellableStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'Pending', 'Confirmed', 'Processing'];
        return cancellableStatuses.includes(status);
    };

    if (loading) {
        return (
            <div className="orders-loading-overlay">
                <div className="premium-loader">
                    <div className="loader-icon">
                        <img src="/kovai-icon.png" alt="Kovai Stories" />
                    </div>
                    <div className="loader-content">
                        <h2>Fetching Your Orders</h2>
                        <div className="progress-bar">
                            <div className="progress-fill"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="my-orders-container">
            {/* ✅ UPDATED: Header */}
            <div className="orders-header">
                <h1>My Orders</h1>
                <button
                    className="continue-shopping-btn"
                    onClick={() => navigate('/home')} // ✅ FIXED: Navigate to home route
                >
                    ← CONTINUE SHOPPING
                </button>
            </div>

            {/* Orders List */}
            <div className="orders-list">
                {orders.length === 0 ? (
                    <div className="no-orders">
                        <div className="no-orders-icon">📦</div>
                        <h3>No orders found</h3>
                        <p>You haven't placed any orders yet.</p>
                        <button
                            className="start-shopping-btn"
                            onClick={() => navigate('/')} // ✅ FIXED: Navigate to home route
                        >
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    orders.map((order) => {
                        const orderStatus = getOrderStatus(order.status);
                        const automationActive = isAutomationActive(order.id);

                        return (
                            <div key={order.id} className="order-card-summary">
                                {/* ✅ UPDATED: Order Header with automation indicator */}
                                <div className="order-summary-header">
                                    <div className="order-header-left">
                                        <h3 className="order-id-blue">Order #{order.id}</h3>

                                    </div>
                                    <span className="order-date-gray">{formatDate(order.createdAt)}</span>
                                </div>

                                {/* Order Total */}
                                <div className="order-total-large">
                                    <h2>₹{getOrderTotal(order)}</h2>
                                </div>

                                {/* ✅ UPDATED: Dynamic Status Badges */}
                                <div className="status-badges-row">
                                    <span
                                        className="order-status-badge"
                                        style={{
                                            backgroundColor: orderStatus.bgColor,
                                            color: orderStatus.color,
                                            border: `1px solid ${orderStatus.color}`
                                        }}
                                    >
                                        {orderStatus.text}
                                    </span>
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

                                {/* Items Section */}
                                <div className="items-section-summary">
                                    <strong>Items:</strong>
                                    <div className="items-list">
                                        {(order.items || order.orderItems || []).map((item, index) => (
                                            <div key={index} className="order-item-row">
                                                <span className="item-name">{item.productName || item.name || 'Product'}</span>
                                                <span className="item-details">
                                                    <span className="item-quantity">Qty: {item.quantity}</span>
                                                    <span className="item-price">₹{item.price}</span>
                                                </span>
                                            </div>
                                        ))}
                                        {(order.items || order.orderItems || []).length === 0 && (
                                            <div className="no-items">No items found</div>
                                        )}
                                    </div>
                                </div>

                                {/* ✅ UPDATED: Action Buttons with better styling */}
                                <div className="order-actions">
                                    <button
                                        onClick={() => navigate(`/order/${order.id}`)}
                                        className="view-details-btn"
                                    >
                                        VIEW DETAILS
                                    </button>
                                    <button
                                        onClick={() => navigate(`/track/${order.id}`)}
                                        className="track-order-btn"
                                    >
                                        TRACK ORDER
                                    </button>
                                    {/* ✅ ADD: Cancel Order button */}
                                    {canCancelOrder(order.status) && (
                                        <button
                                            className="cancel-order-btn"
                                            onClick={() => openCancelModal(order)}
                                            disabled={cancellingOrderId === order.id}
                                        >
                                            {cancellingOrderId === order.id ? 'Cancelling...' : 'CANCEL'}
                                        </button>
                                    )}
                                    {/* ✅ ADD: Return/Exchange button */}
                                    {canReturnOrder(order) && (
                                        <button
                                            className="return-exchange-btn"
                                            onClick={() => navigate(`/return-exchange/${order.id}`)}
                                        >
                                            RETURN /<br />EXCHANGE
                                        </button>
                                    )}
                                </div>

                                {/* ✅ ADD: Last updated info */}
                                <div className="order-footer">
                                    <small className="last-updated">
                                        Last updated: {new Date(order.updatedAt || order.createdAt).toLocaleString()}
                                    </small>
                                </div>

                                {/* ✅ ADD: Cancellation info */}
                                {(orderStatus.text === 'Cancelled' || orderStatus.text === 'CANCELLED') && order.cancellationReason && (
                                    <div className="cancellation-info">
                                        <small>Reason: {order.cancellationReason}</small>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            {/* ✅ ADD: Cancel Order Modal */}
            {showCancelModal && (
                <div className="modal-overlay" onClick={closeCancelModal}>
                    <div className="cancel-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Cancel</h2>
                            <button className="modal-close-btn" onClick={closeCancelModal}>×</button>
                        </div>
                        <div className="modal-body">
                            <p>Are you sure you want to cancel this order?</p>
                            <p className="order-id-display">Order ID: #{selectedOrder?.id.substring(0, 8)}</p>

                            <div className="cancellation-reason-section">
                                <label htmlFor="cancellation-reason">
                                    Reason for Cancellation <span className="required">*</span>
                                </label>
                                <select
                                    id="cancellation-reason"
                                    value={cancellationReason}
                                    onChange={(e) => setCancellationReason(e.target.value)}
                                    className="reason-select"
                                >
                                    <option value="">Select a reason</option>
                                    <option value="Changed my mind">Changed my mind</option>
                                    <option value="Found better price elsewhere">Found better price elsewhere</option>
                                    <option value="Ordered by mistake">Ordered by mistake</option>
                                    <option value="Delivery taking too long">Delivery taking too long</option>
                                    <option value="Want to change shipping address">Want to change shipping address</option>
                                    <option value="Other">Other</option>
                                </select>

                                {cancellationReason === 'Other' && (
                                    <textarea
                                        placeholder="Please specify your reason..."
                                        className="reason-textarea"
                                        onChange={(e) => setCancellationReason(e.target.value)}
                                    />
                                )}
                            </div>

                            <div className="modal-actions">
                                <button
                                    className="modal-cancel-btn"
                                    onClick={closeCancelModal}
                                >
                                    Keep Order
                                </button>
                                <button
                                    className="modal-confirm-btn"
                                    onClick={handleCancelOrder}
                                    disabled={!cancellationReason || cancellingOrderId === selectedOrder?.id}
                                >
                                    {cancellingOrderId === selectedOrder?.id ? 'Cancelling...' : 'Yes, Cancel Order'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyOrders;