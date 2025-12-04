import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './nav';
import '../styles/PaymentMethods.css';

const PaymentMethods = () => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'card',
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cardholderName: '',
    upiId: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    isDefault: false
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      // Simulate API call with mock data
      const mockPaymentMethods = [
        {
          id: 1,
          type: 'card',
          cardNumber: '**** **** **** 1234',
          cardholderName: 'John Doe',
          expiryMonth: '12',
          expiryYear: '2025',
          brand: 'Visa',
          isDefault: true
        },
        {
          id: 2,
          type: 'upi',
          upiId: 'john@paytm',
          isDefault: false
        },
        {
          id: 3,
          type: 'card',
          cardNumber: '**** **** **** 5678',
          cardholderName: 'John Doe',
          expiryMonth: '06',
          expiryYear: '2026',
          brand: 'Mastercard',
          isDefault: false
        }
      ];
      
      setPaymentMethods(mockPaymentMethods);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Simulate API call
      const newPaymentMethod = {
        id: Date.now(),
        ...formData,
        cardNumber: formData.type === 'card' ? `**** **** **** ${formData.cardNumber.slice(-4)}` : undefined
      };
      
      setPaymentMethods(prev => [...prev, newPaymentMethod]);
      resetForm();
      alert('Payment method added successfully!');
    } catch (error) {
      console.error('Error adding payment method:', error);
      alert('Failed to add payment method. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      type: 'card',
      cardNumber: '',
      expiryMonth: '',
      expiryYear: '',
      cardholderName: '',
      upiId: '',
      bankName: '',
      accountNumber: '',
      ifscCode: '',
      isDefault: false
    });
    setShowAddForm(false);
  };

  const deletePaymentMethod = async (methodId) => {
    if (window.confirm('Are you sure you want to delete this payment method?')) {
      setPaymentMethods(prev => prev.filter(method => method.id !== methodId));
      alert('Payment method deleted!');
    }
  };

  const setAsDefault = async (methodId) => {
    setPaymentMethods(prev =>
      prev.map(method => ({
        ...method,
        isDefault: method.id === methodId
      }))
    );
    alert('Default payment method updated!');
  };

  const getCardIcon = (brand) => {
    const icons = {
      'Visa': '💳',
      'Mastercard': '💳',
      'Rupay': '💳',
      'American Express': '💳'
    };
    return icons[brand] || '💳';
  };

  const months = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    return { value: month.toString().padStart(2, '0'), label: month.toString().padStart(2, '0') };
  });

  const years = Array.from({ length: 10 }, (_, i) => {
    const year = new Date().getFullYear() + i;
    return { value: year.toString(), label: year.toString() };
  });

  return (
    <>
      <Navbar />
      <div className="payment-methods-container">
        <div className="payment-header">
          <button onClick={() => navigate('/my-profile')} className="back-btn">
            ← Back to Profile
          </button>
          <h1>💳 Payment Methods</h1>
          <button 
            onClick={() => setShowAddForm(true)} 
            className="add-payment-btn"
          >
            + Add Payment Method
          </button>
        </div>

        {/* Add Payment Form */}
        {showAddForm && (
          <div className="payment-form-overlay">
            <div className="payment-form">
              <div className="form-header">
                <h3>Add Payment Method</h3>
                <button onClick={resetForm} className="close-btn">×</button>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="payment-type-selector">
                  <label className={`type-option ${formData.type === 'card' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="type"
                      value="card"
                      checked={formData.type === 'card'}
                      onChange={handleInputChange}
                    />
                    💳 Credit/Debit Card
                  </label>
                  <label className={`type-option ${formData.type === 'upi' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="type"
                      value="upi"
                      checked={formData.type === 'upi'}
                      onChange={handleInputChange}
                    />
                    📱 UPI
                  </label>
                  <label className={`type-option ${formData.type === 'netbanking' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="type"
                      value="netbanking"
                      checked={formData.type === 'netbanking'}
                      onChange={handleInputChange}
                    />
                    🏦 Net Banking
                  </label>
                </div>

                {formData.type === 'card' && (
                  <div className="card-form">
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleInputChange}
                      placeholder="Card Number"
                      maxLength="19"
                      required
                    />
                    <input
                      type="text"
                      name="cardholderName"
                      value={formData.cardholderName}
                      onChange={handleInputChange}
                      placeholder="Cardholder Name"
                      required
                    />
                    <div className="form-row">
                      <select
                        name="expiryMonth"
                        value={formData.expiryMonth}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Month</option>
                        {months.map(month => (
                          <option key={month.value} value={month.value}>
                            {month.label}
                          </option>
                        ))}
                      </select>
                      <select
                        name="expiryYear"
                        value={formData.expiryYear}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Year</option>
                        {years.map(year => (
                          <option key={year.value} value={year.value}>
                            {year.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {formData.type === 'upi' && (
                  <div className="upi-form">
                    <input
                      type="text"
                      name="upiId"
                      value={formData.upiId}
                      onChange={handleInputChange}
                      placeholder="UPI ID (e.g., yourname@paytm)"
                      required
                    />
                  </div>
                )}

                {formData.type === 'netbanking' && (
                  <div className="netbanking-form">
                    <input
                      type="text"
                      name="bankName"
                      value={formData.bankName}
                      onChange={handleInputChange}
                      placeholder="Bank Name"
                      required
                    />
                    <input
                      type="text"
                      name="accountNumber"
                      value={formData.accountNumber}
                      onChange={handleInputChange}
                      placeholder="Account Number"
                      required
                    />
                    <input
                      type="text"
                      name="ifscCode"
                      value={formData.ifscCode}
                      onChange={handleInputChange}
                      placeholder="IFSC Code"
                      required
                    />
                  </div>
                )}

                <label className="default-checkbox">
                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={formData.isDefault}
                    onChange={handleInputChange}
                  />
                  Set as default payment method
                </label>
                
                <div className="form-actions">
                  <button type="button" onClick={resetForm} className="cancel-btn">
                    Cancel
                  </button>
                  <button type="submit" className="save-btn">
                    Add Payment Method
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Payment Methods List */}
        <div className="payment-methods-list">
          {paymentMethods.length === 0 ? (
            <div className="no-payment-methods">
              <div className="no-payment-icon">💳</div>
              <h3>No payment methods saved</h3>
              <p>Add a payment method for faster checkout</p>
            </div>
          ) : (
            paymentMethods.map(method => (
              <div key={method.id} className="payment-method-card">
                {method.isDefault && (
                  <div className="default-badge">Default</div>
                )}
                
                <div className="payment-method-info">
                  {method.type === 'card' && (
                    <div className="card-info">
                      <div className="card-icon">{getCardIcon(method.brand)}</div>
                      <div className="card-details">
                        <h4>{method.cardNumber}</h4>
                        <p>{method.cardholderName}</p>
                        <span>Expires {method.expiryMonth}/{method.expiryYear}</span>
                      </div>
                    </div>
                  )}
                  
                  {method.type === 'upi' && (
                    <div className="upi-info">
                      <div className="upi-icon">📱</div>
                      <div className="upi-details">
                        <h4>UPI Payment</h4>
                        <p>{method.upiId}</p>
                      </div>
                    </div>
                  )}
                  
                  {method.type === 'netbanking' && (
                    <div className="netbanking-info">
                      <div className="netbanking-icon">🏦</div>
                      <div className="netbanking-details">
                        <h4>{method.bankName}</h4>
                        <p>****{method.accountNumber?.slice(-4)}</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="payment-method-actions">
                  {!method.isDefault && (
                    <button 
                      onClick={() => setAsDefault(method.id)}
                      className="set-default-btn"
                    >
                      Set as Default
                    </button>
                  )}
                  <button 
                    onClick={() => deletePaymentMethod(method.id)}
                    className="delete-btn"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default PaymentMethods;