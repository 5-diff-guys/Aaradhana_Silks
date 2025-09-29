import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Navbar from './nav';
import '../styles/Checkout.css';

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

    useEffect(() => {
        // Get user from localStorage
        const userData = localStorage.getItem('user');
        if (userData) {
            const userInfo = JSON.parse(userData);
            setUser(userInfo);
            
            // ✅ Pre-fill user's email and name from login
            setOrderData(prev => ({
                ...prev,
                shippingAddress: {
                    ...prev.shippingAddress,
                    fullName: userInfo.name || userInfo.fullName || '',
                    email: userInfo.email || ''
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

    const handlePaymentSelection = (paymentMethod) => {
        setShowPaymentDropdown(false);
        
        if (paymentMethod === 'cod') {
            handleCashOnDelivery();
        } else if (paymentMethod === 'online') {
            handleOnlinePayment();
        }
    };

    const handleCashOnDelivery = async () => {
        setLoading(true);
        try {
            const orderPayload = {
                userId: user?.id || user?.email, // Use email as fallback ID
                userEmail: user?.email, // Store user email for reference
                items: [{
                    productId: selectedItem.id,
                    productName: selectedItem.name,
                    quantity: selectedItem.quantity,
                    price: selectedItem.price,
                    selectedSize: selectedItem.selectedSize || '',
                    selectedColor: selectedItem.selectedColor || ''
                }],
                totalAmount: (selectedItem.price * selectedItem.quantity) + 50,
                shippingAddress: orderData.shippingAddress,
                paymentMethod: 'Cash on Delivery',
                paymentStatus: 'Pending',
                orderStatus: 'Confirmed',
                orderDate: new Date().toISOString()
            };

            console.log('Sending order payload:', orderPayload); // Debug log

            const response = await fetch('http://localhost:8089/api/orders/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(orderPayload)
            });

            if (response.ok) {
                const order = await response.json();
                console.log('Order created successfully:', order); // Debug log
                
                // Remove item from cart
                removeFromCart(selectedItem.id, selectedItem.selectedSize, selectedItem.selectedColor);
                
                // Show success message
                setSuccess('Order placed successfully! Order ID: ' + order.id);
                
                // Redirect to cart after 2 seconds
                setTimeout(() => {
                    navigate('/cart');
                }, 2000);
            } else {
                const errorData = await response.text();
                console.error('Order creation failed:', errorData);
                setError('Failed to place order. Please try again.');
            }
        } catch (error) {
            console.error('Order error:', error);
            setError('Network error. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const handleOnlinePayment = async () => {
        setLoading(true);
        try {
            // Simulate online payment processing
            setTimeout(async () => {
                const orderPayload = {
                    userId: user?.id || user?.email,
                    userEmail: user?.email,
                    items: [{
                        productId: selectedItem.id,
                        productName: selectedItem.name,
                        quantity: selectedItem.quantity,
                        price: selectedItem.price,
                        selectedSize: selectedItem.selectedSize || '',
                        selectedColor: selectedItem.selectedColor || ''
                    }],
                    totalAmount: (selectedItem.price * selectedItem.quantity) + 50,
                    shippingAddress: orderData.shippingAddress,
                    paymentMethod: 'Online Payment',
                    paymentStatus: 'Paid',
                    orderStatus: 'Confirmed',
                    orderDate: new Date().toISOString()
                };

                const response = await fetch('http://localhost:8089/api/orders/create', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify(orderPayload)
                });

                if (response.ok) {
                    const order = await response.json();
                    removeFromCart(selectedItem.id, selectedItem.selectedSize, selectedItem.selectedColor);
                    setSuccess('Payment successful! Order placed.');
                    
                    setTimeout(() => {
                        navigate('/cart');
                    }, 2000);
                } else {
                    setError('Payment failed. Please try again.');
                }
                setLoading(false);
            }, 2000);

        } catch (error) {
            console.error('Payment error:', error);
            setError('Payment failed. Please try again.');
            setLoading(false);
        }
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

    const itemTotal = selectedItem.price * selectedItem.quantity;
    const shipping = 50;
    const totalAmount = itemTotal + shipping;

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
                                src={selectedItem.imageUrl || 
                                     (selectedItem.images?.front ? 
                                      `data:${selectedItem.images.front.contentType};base64,${selectedItem.images.front.data.data}` : 
                                      'https://via.placeholder.com/80x80')} 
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
                                ₹{itemTotal.toFixed(2)}
                            </div>
                        </div>
                        
                        <div className="order-total">
                            <div className="total-line">
                                <span>Subtotal:</span>
                                <span>₹{itemTotal.toFixed(2)}</span>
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
                                                <span className="payment-icon">💵</span>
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
                                                <span className="payment-icon">💳</span>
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
            </div>
        </>
    );
};

export default Checkout;