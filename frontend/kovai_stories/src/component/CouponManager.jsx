import React, { useState, useEffect } from 'react';
import '../styles/CouponManager.css';
import API_BASE_URL from '../config/api';

const CouponManager = ({ orderTotal, onCouponApply }) => {
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAvailableCoupons();
  }, []);

  const fetchAvailableCoupons = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/coupons/available`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAvailableCoupons(data);
      }
    } catch (error) {
      console.error('Error fetching coupons:', error);
    }
  };

  const applyCoupon = async (code = couponCode) => {
    if (!code.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/coupons/apply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          couponCode: code,
          orderTotal: orderTotal
        })
      });
      
      if (response.ok) {
        const couponData = await response.json();
        setAppliedCoupon(couponData);
        onCouponApply(couponData);
        setCouponCode('');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Invalid coupon code');
      }
    } catch (error) {
      setError('Failed to apply coupon');
    } finally {
      setLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    onCouponApply(null);
    setError('');
  };

  return (
    <div className="coupon-manager">
      <h3>💰 Apply Coupon</h3>
      
      {/* Applied Coupon Display */}
      {appliedCoupon ? (
        <div className="applied-coupon">
          <div className="coupon-info">
            <span className="coupon-code">{appliedCoupon.code}</span>
            <span className="coupon-discount">-₹{appliedCoupon.discountAmount}</span>
          </div>
          <button onClick={removeCoupon} className="remove-coupon">
            Remove
          </button>
        </div>
      ) : (
        <div className="coupon-input-section">
          <div className="coupon-input">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              className="coupon-input-field"
            />
            <button 
              onClick={() => applyCoupon()}
              disabled={loading || !couponCode.trim()}
              className="apply-coupon-btn"
            >
              {loading ? 'Applying...' : 'Apply'}
            </button>
          </div>
          
          {error && <div className="coupon-error">{error}</div>}
        </div>
      )}
      
      {/* Available Coupons */}
      {availableCoupons.length > 0 && !appliedCoupon && (
        <div className="available-coupons">
          <h4>Available Offers:</h4>
          <div className="coupons-list">
            {availableCoupons.slice(0, 3).map(coupon => (
              <div key={coupon.id} className="coupon-card">
                <div className="coupon-details">
                  <span className="coupon-title">{coupon.title}</span>
                  <span className="coupon-desc">{coupon.description}</span>
                  <span className="coupon-code-display">Code: {coupon.code}</span>
                </div>
                <button 
                  onClick={() => applyCoupon(coupon.code)}
                  className="use-coupon-btn"
                >
                  Use Code
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponManager;