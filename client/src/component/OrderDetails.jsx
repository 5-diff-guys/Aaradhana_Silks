/* filepath: src/components/OrderDetails.jsx */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/OrderDetails.css';
import API_BASE_URL from '../config/api';

const getDisplayPrice = (item) => {
    return item.isDiscountActive && item.discountedPrice && item.discountedPrice < item.price
        ? item.discountedPrice
        : item.price;
};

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

            console.log('Fetching order details for ID:', orderId);

            const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const orderData = await response.json();
                console.log('Order details fetched:', orderData);
                setOrder(orderData);
            } else {
                console.error('Failed to fetch order details:', response.status);
            }
        } catch (error) {
            console.error('Error fetching order details:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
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
        return 'PENDING';
    };

    // ✅ FIXED - Parse shipping address into individual fields
    const parseShippingInfo = (order) => {
        console.log('Parsing shipping info for order:', order.id);
        console.log('Raw shipping address:', order.shippingAddress);

        const shippingInfo = {
            name: order.customerName || 'Not provided',
            email: order.customerEmail || 'Not provided',
            phone: order.customerPhone || 'Not provided',
            address: 'Not provided'
        };

        // Parse the shipping address string
        if (order.shippingAddress) {
            const addressStr = order.shippingAddress;

            // Try to extract structured data from the address string
            if (addressStr.includes('fullName=')) {
                // Parse the complex address format
                const fullNameMatch = addressStr.match(/fullName=([^,]+)/);
                const emailMatch = addressStr.match(/email=([^,]+)/);
                const phoneMatch = addressStr.match(/phone=([^,]+)/);
                const addressMatch = addressStr.match(/address=([^,]+)/);
                const cityMatch = addressStr.match(/city=([^,]+)/);
                const stateMatch = addressStr.match(/state=([^,]+)/);
                const pincodeMatch = addressStr.match(/pincode=([^,]+)/);
                const landmarkMatch = addressStr.match(/landmark=([^}]+)/);

                if (fullNameMatch) shippingInfo.name = fullNameMatch[1].trim();
                if (emailMatch) shippingInfo.email = emailMatch[1].trim();
                if (phoneMatch) shippingInfo.phone = phoneMatch[1].trim();

                // Construct clean address
                let addressParts = [];
                if (addressMatch) addressParts.push(addressMatch[1].trim());
                if (cityMatch) addressParts.push(cityMatch[1].trim());
                if (stateMatch) addressParts.push(stateMatch[1].trim());
                if (pincodeMatch) addressParts.push(pincodeMatch[1].trim());
                if (landmarkMatch) addressParts.push('Landmark: ' + landmarkMatch[1].trim());

                if (addressParts.length > 0) {
                    shippingInfo.address = addressParts.join(', ');
                }
            } else {
                // Simple address format
                shippingInfo.address = addressStr;
            }
        }

        console.log('Parsed shipping info:', shippingInfo);
        return shippingInfo;
    };

    // ✅ FIXED - Show order items properly
    const getOrderItems = (order) => {
        console.log('Getting order items for order:', order.id);
        console.log('Order.items:', order.items);
        console.log('Order.orderItems:', order.orderItems);

        const items = order.items || order.orderItems || [];

        if (!items || items.length === 0) {
            return (
                <div className="no-items">
                    <p>No items found in this order</p>
                    <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
                        Debug Info: Items array is empty in database
                    </p>
                </div>
            );
        }

        return items.map((item, index) => {
            const productName = item.productName || item.name || `Product ${item.productId}`;
            const quantity = item.quantity || 1;
            const price = item.price || 0;
            const size = item.size || item.selectedSize || '';
            const color = item.color || item.selectedColor || '';

            // Get product image
            let imageSrc;
            if (item.images) {
                if (Array.isArray(item.images) && item.images.length > 0) {
                    imageSrc = item.images[0];
                } else if (typeof item.images === 'object' && item.images.front) {
                    imageSrc = item.images.front;
                }
            } else if (item.imageUrl) {
                imageSrc = item.imageUrl;
            } else if (item.image) {
                imageSrc = item.image;
            }

            // ✅ FIX: Ensure image URL is properly formatted
            if (imageSrc) {
                // If image is a relative path or doesn't start with http, prepend API_BASE_URL
                if (!imageSrc.startsWith('http')) {
                    imageSrc = `${API_BASE_URL}${imageSrc.startsWith('/') ? '' : '/'}${imageSrc}`;
                }
            } else {
                imageSrc = "https://placehold.co/100x100/png?text=No+Image";
            }

            console.log('Image source for', productName, ':', imageSrc);

            return (
                <div key={`${item.id || item.productId || index}`} className="item-card">
                    <img
                        src={imageSrc}
                        alt={productName}
                        className="order-item-image"
                        onError={(e) => {
                            e.target.src = "https://placehold.co/100x100/png?text=No+Image";
                        }}
                    />
                    <div className="item-details">
                        <h4 className="item-name">{productName}</h4>
                        {size && <p className="item-size">Size: {size}</p>}
                        {color && <p className="item-color">Color: {color}</p>}
                        <div className="item-pricing">
                            <span className="order-item-price">
                                ₹{getDisplayPrice(item)} × {item.quantity}
                            </span>
                            <span className="order-item-total">
                                ₹{(getDisplayPrice(item) * item.quantity).toFixed(2)}
                            </span>
                        </div>
                    </div>
                </div>
            );
        });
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
            </div>
        );
    }

    const shippingInfo = parseShippingInfo(order);

    const orderTotal = order.items
        ? order.items.reduce((sum, item) => sum + getDisplayPrice(item) * item.quantity, 0)
        : order.total || order.totalAmount || 0;

    return (
        <div className="order-details-container">
            {/* Header */}
            <div className="order-details-header">
                <h1>Order Details</h1>
                <button className="back-btn" onClick={() => navigate('/my-orders')}>
                    ← Back to Orders
                </button>
            </div>

            {/* Order Details Card */}
            <div className="order-details-card">
                {/* Order Header */}
                <div className="order-header">
                    <h3 className="order-id">Order ID: {order.id}</h3>
                    <span className="order-date">{formatDate(order.createdAt)}</span>
                </div>

                {/* Order Total */}
                <div className="order-total">
                    <h3>₹{orderTotal.toFixed(2)}</h3>
                </div>

                {/* Status Badges */}
                <div className="status-badges">
                    <span className="status-badge confirmed">CONFIRMED</span>
                    <span className={`payment-badge ${getPaymentStatus(order).toLowerCase()}`}>
                        PAYMENT: {getPaymentStatus(order)}
                    </span>
                </div>

                {/* Payment Method */}
                <div className="details-section">
                    <h4>Payment Method:</h4>
                    <div className="payment-method-info">
                        <span className="payment-text">{getPaymentMethod(order)}</span>
                        {(order.paymentMethod === 'COD' || order.paymentMethod === 'CASH_ON_DELIVERY') && (
                            <div className="cod-payment-note">
                                💰 Pay ₹{orderTotal.toFixed(2)} on delivery
                            </div>
                        )}
                    </div>
                </div>

                {/* Items */}
                <div className="details-section">
                    <h4>Items:</h4>
                    <div className="items-container">
                        {getOrderItems(order)}
                    </div>
                </div>

                {/* ✅ FIXED - Shipping Information with proper parsing */}
                <div className="details-section">
                    <h4>Shipping Information:</h4>
                    <div className="shipping-info">
                        <div className="shipping-row">
                            <span className="shipping-label">Name:</span>
                            <span className="shipping-value">{shippingInfo.name}</span>
                        </div>
                        <div className="shipping-row">
                            <span className="shipping-label">Email:</span>
                            <span className="shipping-value">{shippingInfo.email}</span>
                        </div>
                        <div className="shipping-row">
                            <span className="shipping-label">Phone:</span>
                            <span className="shipping-value">{shippingInfo.phone}</span>
                        </div>
                        <div className="shipping-row">
                            <span className="shipping-label">Address:</span>
                            <span className="shipping-value">{shippingInfo.address}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetails;