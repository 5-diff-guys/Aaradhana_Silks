import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from './nav';
import '../styles/ReturnExchange.css';
import API_BASE_URL from '../config/api';

const ReturnExchange = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [requestType, setRequestType] = useState('return'); // Default: 'return'
  const [selectedItems, setSelectedItems] = useState([]);
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setOrder(data);
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleItemToggle = (itemId) => {
    setSelectedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) {
      alert('You can upload up to 5 images only.');
      return;
    }

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImages(prev => [...prev, {
          file,
          preview: event.target.result
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) return alert('Select at least one item.');
    if (!reason) return alert('Please choose a reason.');

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('orderId', orderId);
      formData.append('requestType', requestType);
      formData.append('items', JSON.stringify(selectedItems));
      formData.append('reason', reason);
      formData.append('description', description);

      images.forEach(img => formData.append('images', img.file));

      const response = await fetch(`${API_BASE_URL}/api/orders/return-exchange`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (response.ok) {
        alert(`${requestType.toUpperCase()} request submitted successfully!`);
        navigate('/my-orders');
      } else {
        alert('Something went wrong. Please try again.');
      }
    } catch (err) {
      console.error('Request submission failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const reasonList = {
    return: ['Defective/Damaged', 'Wrong item', 'Size/Fit issues', 'Not as described', 'Changed mind', 'Quality issues', 'Other'],
    exchange: ['Wrong size', 'Wrong color', 'Defective product', 'Better fit needed', 'Different variant preferred', 'Other']
  };

  if (loading) return (
    <div className="loading-view">
      <Navbar />
      <p>Loading order details...</p>
    </div>
  );

  if (!order) return (
    <div className="error-view">
      <Navbar />
      <h3>Order Not Found</h3>
      <button onClick={() => navigate('/my-orders')}>Back to Orders</button>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="return-exchange-container">
        <header className="return-exchange-header">
          <button className="back-btn" onClick={() => navigate('/my-orders')}>
            <span>←</span> Back to Orders
          </button>
          <h1>Return or Exchange</h1>
          <span className="order-id-label">Order ID: #{order.id}</span>
        </header>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Choose Type */}
          <div className="form-section">
            <h3>1. What service do you need?</h3>
            <div className="type-selector">
              <button
                type="button"
                className={`type-btn ${requestType === 'return' ? 'active' : ''}`}
                onClick={() => setRequestType('return')}
              >
                <div className="selection-dot">
                  {requestType === 'return' && <span className="tick">✓</span>}
                </div>
                <strong>Return</strong>
                <small>Send items back for a refund</small>
              </button>
              <button
                type="button"
                className={`type-btn ${requestType === 'exchange' ? 'active' : ''}`}
                onClick={() => setRequestType('exchange')}
              >
                <div className="selection-dot">
                  {requestType === 'exchange' && <span className="tick">✓</span>}
                </div>
                <strong>Exchange</strong>
                <small>Replace items with a new one</small>
              </button>
            </div>
          </div>

          {/* Step 2: Select Items */}
          <div className="form-section">
            <h3>2. Select items to {requestType === 'return' ? 'Return' : 'Exchange'}</h3>
            <div className="items-grid">
              {(order.items || order.orderItems || []).map(item => (
                <div
                  key={item.id}
                  className={`item-selection-card ${selectedItems.includes(item.id) ? 'selected' : ''}`}
                  onClick={() => handleItemToggle(item.id)}
                >
                  <div className="item-checkbox">
                    {selectedItems.includes(item.id) && <span className="tick">✓</span>}
                  </div>
                  <img src={item.product?.imageUrl || item.imageUrl} alt={item.product?.name || item.name} />
                  <div className="item-meta">
                    <h4>{item.product?.name || item.name}</h4>
                    <p>Qty: {item.quantity} | Price: ₹{item.price}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step 3: Choose Reason */}
          <div className="form-section">
            <h3>3. What's the reason?</h3>
            <div className="reason-grid">
              {reasonList[requestType].map(r => (
                <label key={r} className="reason-label">
                  <input
                    type="radio"
                    name="return_reason"
                    value={r}
                    checked={reason === r}
                    onChange={(e) => setReason(e.target.value)}
                  />
                  {r}
                </label>
              ))}
            </div>

            <div className="description-container">
              <h4>Tell us more (Optional)</h4>
              <textarea
                className="description-textarea"
                placeholder="Share more details about your request here..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          {/* Step 4: Photos */}
          <div className="form-section">
            <h3>4. Add Photos (Recommended)</h3>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: '-15px 0 15px 0' }}>
              Upload images showing the condition of the items.
            </p>
            <label className="upload-placeholder" htmlFor="img-upload">
              <span>📷 Click to add photos ({images.length}/5)</span>
              <input
                id="img-upload"
                type="file"
                multiple
                hidden
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>
            <div className="preview-grid">
              {images.map((img, i) => (
                <div key={i} className="image-preview-item">
                  <img src={img.preview} alt="upload preview" />
                  <button type="button" className="remove-img-btn" onClick={() => removeImage(i)}>×</button>
                </div>
              ))}
            </div>
          </div>

          <div className="form-footer">
            <button
              type="submit"
              className="submit-btn"
              disabled={submitting || selectedItems.length === 0}
            >
              {submitting ? 'Submitting Request...' : `Submit ${requestType === 'return' ? 'Return' : 'Exchange'} Request`}
            </button>

            <div className="info-box">
              <h4>What happens next?</h4>
              <ul>
                <li>Our team will review your request within 24-48 hours.</li>
                <li>Once approved, you will receive pickup instructions.</li>
                <li>The {requestType === 'return' ? 'refund' : 'exchange'} will be processed after the item is received and inspected.</li>
              </ul>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default ReturnExchange;