import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Navbar from './nav';
import '../styles/Checkout.css';
import OrderConfirmation from './OrderConfirmation';
import API_BASE_URL from '../config/api';

const Checkout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { removeFromCart } = useCart();

    const [user, setUser] = useState(null);
    const [selectedItem, setSelectedItem] = useState(null);
    const [showPaymentDropdown, setShowPaymentDropdown] = useState(false);
    const [orderData, setOrderData] = useState({
        shippingAddress: {
            fullName: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            state: '',
            pincode: '',
            landmark: ''
        }
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showOrderConfirmation, setShowOrderConfirmation] = useState(false);
    const [orderConfirmationData, setOrderConfirmationData] = useState(null);

    useEffect(() => {
        // Get user from localStorage
        const userData = localStorage.getItem('user');
        if (userData) {
            const userInfo = JSON.parse(userData);
            setUser(userInfo);

            // ✅ Auto-fill all saved profile data in checkout form
            setOrderData(prev => ({
                ...prev,
                shippingAddress: {
                    ...prev.shippingAddress,
                    fullName: userInfo.name || userInfo.fullName || '',
                    email: userInfo.email || '',
                    phone: userInfo.phone || '',
                    address: userInfo.address || '',
                    city: userInfo.city || '',
                    state: userInfo.state || '',
                    pincode: userInfo.pincode || '',
                    landmark: '' // Landmark is optional, don't auto-fill
                }
            }));
        }

        // Get selected item from navigation state
        if (location.state?.selectedItem) {
            setSelectedItem(location.state.selectedItem);
        } else {
            // If no item selected, redirect back to cart
            navigate('/cart');
        }
    }, [location, navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setOrderData(prev => ({
            ...prev,
            shippingAddress: {
                ...prev.shippingAddress,
                [name]: value
            }
        }));
    };

    const handlePlaceOrderClick = () => {
        // If dropdown is already open, close it (toggle behavior)
        if (showPaymentDropdown) {
            setShowPaymentDropdown(false);
            return;
        }

        // Validate shipping address
        const { shippingAddress } = orderData;
        if (!shippingAddress.fullName || !shippingAddress.email || !shippingAddress.phone ||
            !shippingAddress.address || !shippingAddress.city ||
            !shippingAddress.state || !shippingAddress.pincode) {
            setError('Please fill all required fields');
            return;
        }

        // Validate phone number (10 digits)
        const phoneRegex = /^[0-9]{10}$/;
        if (!phoneRegex.test(shippingAddress.phone)) {
            setError('Please enter a valid 10-digit phone number');
            return;
        }

        // Validate pincode (6 digits)
        const pincodeRegex = /^[0-9]{6}$/;
        if (!pincodeRegex.test(shippingAddress.pincode)) {
            setError('Please enter a valid 6-digit pincode');
            return;
        }

        // Show payment dropdown
        setShowPaymentDropdown(true);
        setError('');
    };

    const [showOnlinePaymentModal, setShowOnlinePaymentModal] = useState(false);

    const handlePaymentSelection = (paymentMethod) => {
        setShowPaymentDropdown(false);

        if (paymentMethod === 'cod') {
            handleCashOnDelivery();
        } else if (paymentMethod === 'online') {
            // Show "coming soon" modal instead of processing
            setShowOnlinePaymentModal(true);
        }
    };

    const handleCashOnDelivery = async () => {
        setLoading(true);
        try {
            const orderPayload = {
                userId: user?.id,
                customerName: orderData.shippingAddress.fullName,
                customerEmail: orderData.shippingAddress.email,
                customerPhone: orderData.shippingAddress.phone,
                shippingAddress: `{fullName=${orderData.shippingAddress.fullName}, email=${orderData.shippingAddress.email}, phone=${orderData.shippingAddress.phone}, address=${orderData.shippingAddress.address}, city=${orderData.shippingAddress.city}, state=${orderData.shippingAddress.state}, pincode=${orderData.shippingAddress.pincode}, landmark=${orderData.shippingAddress.landmark}}`,
                paymentMethod: 'COD',
                totalAmount: ((selectedItem.discountedPrice && selectedItem.discountedPrice < selectedItem.price ? selectedItem.discountedPrice : selectedItem.price) * selectedItem.quantity) + 50,
                orderItems: [{ // ✅ CRITICAL - Ensure this is sent correctly
                    productId: selectedItem.id,
                    productName: selectedItem.name || selectedItem.title,
                    quantity: selectedItem.quantity || 1,
                    price: selectedItem.discountedPrice && selectedItem.discountedPrice < selectedItem.price ? selectedItem.discountedPrice : selectedItem.price,
                    selectedSize: selectedItem.selectedSize || 'S',
                    selectedColor: selectedItem.selectedColor || ''
                }]
            };

            const response = await fetch(`${API_BASE_URL}/api/orders/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(orderPayload)
            });

            if (response.ok) {
                const result = await response.json();

                // Show order confirmation
                setOrderConfirmationData({
                    orderId: result.orderId,
                    totalAmount: orderPayload.totalAmount,
                    paymentMethod: 'COD',
                    customerName: orderPayload.customerName,
                    shippingAddress: orderPayload.shippingAddress,
                    orderItems: orderPayload.orderItems
                });
                setShowOrderConfirmation(true);

                // Remove item from cart
                removeFromCart(selectedItem.id, selectedItem.selectedSize, selectedItem.selectedColor);
            } else {
                const errorData = await response.text();
                setError('Failed to place order. Please try again.');
            }
        } catch (error) {
            setError('Network error. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const handleOnlinePayment = async () => {
        setLoading(true);
        try {

            const orderPayload = {
                userId: user?.id,
                customerName: orderData.shippingAddress.fullName,
                customerEmail: orderData.shippingAddress.email,
                customerPhone: orderData.shippingAddress.phone,
                shippingAddress: `{fullName=${orderData.shippingAddress.fullName}, email=${orderData.shippingAddress.email}, phone=${orderData.shippingAddress.phone}, address=${orderData.shippingAddress.address}, city=${orderData.shippingAddress.city}, state=${orderData.shippingAddress.state}, pincode=${orderData.shippingAddress.pincode}, landmark=${orderData.shippingAddress.landmark}}`,
                paymentMethod: 'ONLINE',
                totalAmount: (selectedItem.price * selectedItem.quantity) + 50,
                orderItems: [{
                    productId: selectedItem.id,
                    productName: selectedItem.name || selectedItem.title,
                    quantity: selectedItem.quantity || 1,
                    price: selectedItem.price,
                    selectedSize: selectedItem.selectedSize || 'S',
                    selectedColor: selectedItem.selectedColor || ''
                }]
            };

            const response = await fetch(`${API_BASE_URL}/api/orders/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(orderPayload)
            });

            if (response.ok) {
                const result = await response.json();
                setOrderConfirmationData({
                    orderId: result.orderId,
                    totalAmount: orderPayload.totalAmount,
                    paymentMethod: 'ONLINE',
                    customerName: orderPayload.customerName,
                    shippingAddress: orderPayload.shippingAddress,
                    orderItems: orderPayload.orderItems
                });
                setShowOrderConfirmation(true);

                removeFromCart(selectedItem.id, selectedItem.selectedSize, selectedItem.selectedColor);
            } else {
                const errorData = await response.text();
                setError('Payment failed. Please try again.');
            }
        } catch (error) {
            setError('Payment failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handlePlaceOrder = async () => {
        if (!validateForm()) return;

        setLoading(true);
        try {
            const orderData = {
                userId: user.id,
                customerName: shippingDetails.fullName,
                customerEmail: shippingDetails.email,
                customerPhone: shippingDetails.phone,
                shippingAddress: `${shippingDetails.address}, ${shippingDetails.city}, ${shippingDetails.state} - ${shippingDetails.pincode}, ${shippingDetails.landmark}`,
                paymentMethod: paymentMethod,
                totalAmount: totalAmount,
                orderItems: cart.map(item => {
                    return {
                        productId: item.id,
                        productName: item.name || item.title, // Try both name and title
                        quantity: item.quantity || 1,
                        price: item.price,
                        selectedSize: item.selectedSize || 'S',
                        selectedColor: item.selectedColor || ''
                    };
                })
            };

            const response = await fetch(`${API_BASE_URL}/api/orders/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(orderData)
            });

            if (response.ok) {
                const result = await response.json();

                setOrderConfirmationData({
                    orderId: result.orderId,
                    totalAmount: totalAmount,
                    paymentMethod: paymentMethod,
                    customerName: shippingDetails.fullName,
                    shippingAddress: `${shippingDetails.address}, ${shippingDetails.city}, ${shippingDetails.state} - ${shippingDetails.pincode}`,
                    orderItems: cart
                });
                setShowOrderConfirmation(true);

                // Clear cart after successful order
                // Clear cart logic here if needed
            } else {
                const error = await response.text();
                setError('Failed to place order. Please try again.');
            }
        } catch (error) {
            setError('Error placing order. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const handleCloseConfirmation = () => {
        setShowOrderConfirmation(false);
        setOrderConfirmationData(null);
        // Optionally redirect to home or orders page
        navigate('/home');
    };

    if (!user) {
        return (
            <>
                <Navbar />
                <div className="checkout-error">
                    <h2>Please Login</h2>
                    <button onClick={() => navigate('/')}>Go to Login</button>
                </div>
            </>
        );
    }

    if (!selectedItem) {
        return (
            <>
                <Navbar />
                <div className="checkout-error">
                    <h2>No Item Selected</h2>
                    <button onClick={() => navigate('/cart')}>Go to Cart</button>
                </div>
            </>
        );
    }

    const displayPrice =
        selectedItem.isDiscountActive &&
            selectedItem.discountedPrice &&
            selectedItem.discountedPrice < selectedItem.price
            ? selectedItem.discountedPrice
            : selectedItem.price;

    const itemTotal = selectedItem.price * selectedItem.quantity; // price is already discounted
    const shipping = 50;
    const totalAmount = (displayPrice * selectedItem.quantity) + shipping;

    return (
        <>
            <Navbar />
            <div className="checkout-container">
                <div className="checkout-header">
                    <h1>Checkout</h1>
                    <button onClick={() => navigate('/cart')} className="back-btn">
                        ← Back to Cart
                    </button>
                </div>

                <div className="checkout-content">
                    {/* Order Summary */}
                    <div className="order-summary">
                        <h2>Order Summary</h2>
                        <div className="order-item">
                            <img
                                src={
                                    selectedItem.imageUrl ||
                                    (Array.isArray(selectedItem.images) && selectedItem.images.length > 0
                                        ? selectedItem.images[0]
                                        : selectedItem.images?.front) ||
                                    "https://via.placeholder.com/80x80"
                                }
                                alt={selectedItem.name}
                            />
                            <div className="item-details">
                                <h4>{selectedItem.name}</h4>
                                <p>{selectedItem.brand}</p>
                                {selectedItem.selectedSize && <p>Size: {selectedItem.selectedSize}</p>}
                                {selectedItem.selectedColor && <p>Color: {selectedItem.selectedColor}</p>}
                                <p>Qty: {selectedItem.quantity}</p>
                            </div>
                            <div className="item-price">
                                ₹{(displayPrice * selectedItem.quantity).toFixed(2)}
                            </div>
                        </div>

                        <div className="order-total">
                            <div className="total-line">
                                <span>Subtotal:</span>
                                <span>₹{(displayPrice * selectedItem.quantity).toFixed(2)}</span>
                            </div>
                            <div className="total-line">
                                <span>Shipping:</span>
                                <span>₹{shipping.toFixed(2)}</span>
                            </div>
                            <div className="total-line total">
                                <span>Total:</span>
                                <span>₹{totalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Shipping Form */}
                    <div className="shipping-form">
                        <h2>Shipping Address</h2>
                        {error && <div className="error-message">{error}</div>}
                        {success && <div className="success-message">{success}</div>}

                        <form onSubmit={(e) => e.preventDefault()}>
                            <div className="form-row">
                                <input
                                    type="text"
                                    name="fullName"
                                    placeholder="Full Name *"
                                    value={orderData.shippingAddress.fullName}
                                    onChange={handleInputChange}
                                    required
                                />
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Email Address *"
                                    value={orderData.shippingAddress.email}
                                    onChange={handleInputChange}
                                    required
                                    style={{
                                        backgroundColor: '#f0f8ff',
                                        border: '2px solid #4CAF50',
                                        color: '#333'
                                    }}
                                    readOnly // ✅ Make it read-only since it's from login
                                />
                            </div>

                            <div className="form-row">
                                <input
                                    type="tel"
                                    name="phone"
                                    placeholder="Phone Number (10 digits) *"
                                    value={orderData.shippingAddress.phone}
                                    onChange={handleInputChange}
                                    maxLength="10"
                                    required
                                />
                                <input
                                    type="text"
                                    name="pincode"
                                    placeholder="Pincode (6 digits) *"
                                    value={orderData.shippingAddress.pincode}
                                    onChange={handleInputChange}
                                    maxLength="6"
                                    required
                                />
                            </div>

                            <textarea
                                name="address"
                                placeholder="Complete Address *"
                                value={orderData.shippingAddress.address}
                                onChange={handleInputChange}
                                required
                            />

                            <div className="form-row">
                                <input
                                    type="text"
                                    name="city"
                                    placeholder="City *"
                                    value={orderData.shippingAddress.city}
                                    onChange={handleInputChange}
                                    required
                                />
                                <input
                                    type="text"
                                    name="state"
                                    placeholder="State *"
                                    value={orderData.shippingAddress.state}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <input
                                type="text"
                                name="landmark"
                                placeholder="Landmark (Optional)"
                                value={orderData.shippingAddress.landmark}
                                onChange={handleInputChange}
                            />
                        </form>

                        {/* Place Order Button with Dropdown */}
                        <div className="place-order-section">
                            <div className="place-order-container">
                                <button
                                    onClick={handlePlaceOrderClick}
                                    className="place-order-btn"
                                    disabled={loading}
                                    type="button"
                                >
                                    {loading ? 'Processing...' : `Place Order (₹${totalAmount.toFixed(2)})`}
                                </button>

                                {/* Payment Options Dropdown */}
                                {showPaymentDropdown && (
                                    <div className="payment-dropdown">
                                        <div className="dropdown-arrow"></div>
                                        <div className="payment-options">
                                            <button
                                                onClick={() => handlePaymentSelection('cod')}
                                                className="payment-option"
                                                disabled={loading}
                                                type="button"
                                            >
                                                <span className="payment-icon">
                                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <rect x="2" y="6" width="20" height="12" rx="2" stroke="#28a745" strokeWidth="2" />
                                                        <circle cx="12" cy="12" r="3" stroke="#28a745" strokeWidth="2" />
                                                        <path d="M18 10V14" stroke="#28a745" strokeWidth="2" strokeLinecap="round" />
                                                        <path d="M6 10V14" stroke="#28a745" strokeWidth="2" strokeLinecap="round" />
                                                    </svg>
                                                </span>
                                                <div className="payment-text">
                                                    <strong>Cash on Delivery</strong>
                                                    <small>Pay ₹{totalAmount.toFixed(2)} when order arrives</small>
                                                </div>
                                            </button>

                                            <button
                                                onClick={() => handlePaymentSelection('online')}
                                                className="payment-option"
                                                disabled={loading}
                                                type="button"
                                            >
                                                <span className="payment-icon">
                                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <rect x="3" y="5" width="18" height="14" rx="2" stroke="#667eea" strokeWidth="2" />
                                                        <path d="M3 10H21" stroke="#667eea" strokeWidth="2" />
                                                        <path d="M7 15H11" stroke="#667eea" strokeWidth="2" strokeLinecap="round" />
                                                    </svg>
                                                </span>
                                                <div className="payment-text">
                                                    <strong>Online Payment</strong>
                                                    <small>Pay ₹{totalAmount.toFixed(2)} with card/UPI</small>
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {loading && (
                                <div className="loading-section">
                                    <div className="loading-spinner"></div>
                                    <p>Processing your order...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Click outside to close dropdown */}
                {showPaymentDropdown && (
                    <div
                        className="dropdown-overlay"
                        onClick={() => setShowPaymentDropdown(false)}
                    ></div>
                )}

                {/* Online Payment Coming Soon Modal */}
                {showOnlinePaymentModal && (
                    <div className="modal-overlay" onClick={() => setShowOnlinePaymentModal(false)}>
                        <div className="online-payment-modal" onClick={(e) => e.stopPropagation()}>
                            <button className="modal-close" onClick={() => setShowOnlinePaymentModal(false)}>
                                ✕
                            </button>

                            <div className="modal-icon">
                                <svg width="100" height="100" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <defs>
                                        <linearGradient id="gradShield" x1="0%" y1="0%" x2="100%" y2="100%">
                                            <stop offset="0%" stopColor="#6366f1" />
                                            <stop offset="100%" stopColor="#4f46e5" />
                                        </linearGradient>
                                    </defs>
                                    <path d="M12 2L4 5V11C4 16.19 7.41 20.91 12 22C16.59 20.91 20 16.19 20 11V5L12 2Z" fill="url(#gradShield)" fillOpacity="0.1" stroke="url(#gradShield)" strokeWidth="1.5" />
                                    <path d="M12 7V13" stroke="url(#gradShield)" strokeWidth="2" strokeLinecap="round" />
                                    <circle cx="12" cy="15" r="1" fill="url(#gradShield)" />
                                    <path d="M9 11L11 13L15 9" stroke="url(#gradShield)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>

                            <h2>Online Payment Coming Soon!</h2>

                            <p className="modal-description">
                                We're working hard to bring you secure online payment options.
                                In the meantime, enjoy hassle-free shopping with our flexible payment methods!
                            </p>

                            <div className="payment-benefits">
                                <div className="benefit-card">
                                    <div className="benefit-icon">
                                        <svg width="56" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <defs>
                                                <linearGradient id="gradCash" x1="0%" y1="0%" x2="100%" y2="100%">
                                                    <stop offset="0%" stopColor="#10b981" />
                                                    <stop offset="100%" stopColor="#059669" />
                                                </linearGradient>
                                            </defs>
                                            <rect x="2" y="5" width="20" height="14" rx="3" fill="url(#gradCash)" fillOpacity="0.1" stroke="url(#gradCash)" strokeWidth="1.5" />
                                            <circle cx="12" cy="12" r="4" stroke="url(#gradCash)" strokeWidth="1.5" />
                                            <path d="M5 8H7M17 8H19M5 16H7M17 16H19" stroke="url(#gradCash)" strokeWidth="1.5" strokeLinecap="round" />
                                            <path d="M12 10V14" stroke="url(#gradCash)" strokeWidth="2" strokeLinecap="round" />
                                        </svg>
                                    </div>
                                    <h3>Cash on Delivery</h3>
                                    <p>Safe & secure cash payment at door</p>
                                </div>

                                <div className="benefit-card highlight">
                                    <div className="benefit-icon">
                                        <svg width="40" height="56" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <rect x="5" y="2" width="14" height="20" rx="3" stroke="white" strokeWidth="1.5" />
                                            <rect x="7" y="4" width="10" height="13" rx="1" fill="white" fillOpacity="0.2" />
                                            <circle cx="12" cy="19.5" r="1" fill="white" />
                                            <path d="M9 7H15" stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
                                            <path d="M10 14L12 16L16 12" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </div>
                                    <h3>Digital at Delivery</h3>
                                    <p>Scan UPI or pay via GPay/Paytm when your order arrives!</p>
                                    <div className="payment-icons">
                                        <svg width="32" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <rect x="2" y="5" width="20" height="14" rx="2" fill="white" fillOpacity="0.2" stroke="white" strokeWidth="1" />
                                            <rect x="4" y="8" width="16" height="3" fill="white" fillOpacity="0.3" />
                                            <rect x="4" y="13" width="4" height="2" fill="white" fillOpacity="0.3" />
                                        </svg>
                                        <svg width="24" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12 2L4 9V22H20V9L12 2Z" fill="white" fillOpacity="0.2" stroke="white" strokeWidth="1" />
                                            <rect x="10" y="11" width="4" height="4" fill="white" fillOpacity="0.5" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button
                                    className="btn-primary-modal"
                                    onClick={() => {
                                        setShowOnlinePaymentModal(false);
                                        handleCashOnDelivery();
                                    }}
                                >
                                    Continue with COD 🎉
                                </button>
                                <button
                                    className="btn-secondary-modal"
                                    onClick={() => setShowOnlinePaymentModal(false)}
                                >
                                    Go Back
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ✅ Add Order Confirmation Modal */}
                {showOrderConfirmation && (
                    <OrderConfirmation
                        orderData={orderConfirmationData}
                        onClose={handleCloseConfirmation}
                    />
                )}
            </div>
        </>
    );
};

export default Checkout;