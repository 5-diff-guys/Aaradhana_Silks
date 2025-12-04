import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from './nav';
import '../styles/ReturnExchange.css';
import API_BASE_URL from '../config/api';

const ReturnExchange = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [requestType, setRequestType] = useState('return'); // 'return' or 'exchange'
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
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleItemSelection = (itemId, selected) => {
    if (selected) {
      setSelectedItems([...selectedItems, itemId]);
    } else {
      setSelectedItems(selectedItems.filter(id => id !== itemId));
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) {
      alert('Maximum 5 images allowed');
      return;
    }
    
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImages(prev => [...prev, {
          file,
          preview: e.target.result,
          name: file.name
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const submitRequest = async () => {
    if (selectedItems.length === 0) {
      alert('Please select at least one item');
      return;
    }
    
    if (!reason) {
      alert('Please select a reason');
      return;
    }
    
    setSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      
      formData.append('orderId', orderId);
      formData.append('requestType', requestType);
      formData.append('items', JSON.stringify(selectedItems));
      formData.append('reason', reason);
      formData.append('description', description);
      
      images.forEach((image, index) => {
        formData.append(`images`, image.file);
      });
      
      const response = await fetch(`${API_BASE_URL}/api/orders/return-exchange`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      if (response.ok) {
        alert(`${requestType} request submitted successfully!`);
        navigate('/my-orders');
      } else {
        throw new Error('Failed to submit request');
      }
    } catch (error) {
      console.error('Error submitting request:', error);
      alert('Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const reasons = {
    return: [
      'Defective/Damaged product',
      'Wrong item received',
      'Size/fit issues',
      'Not as described',
      'Changed mind',
      'Quality issues',
      'Other'
    ],
    exchange: [
      'Wrong size received',
      'Wrong color received',
      'Defective product',
      'Better size needed',
      'Different variant preferred',
      'Other'
    ]
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="return-exchange-container">
          <div className="loading">Loading order details...</div>
        </div>
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Navbar />
        <div className="return-exchange-container">
          <div className="error">Order not found</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="return-exchange-container">
        <div className="return-exchange-header">
          <button onClick={() => navigate('/my-orders')} className="back-btn">
            ← Back to Orders
          </button>
          <h1>Return/Exchange Request</h1>
          <p>Order #{order.id}</p>
        </div>

        <div className="request-type-selector">
          <div className="type-options">
            <label className={`type-option ${requestType === 'return' ? 'active' : ''}`}>
              <input
                type="radio"
                value="return"
                checked={requestType === 'return'}
                onChange={(e) => setRequestType(e.target.value)}
              />
              <span className="type-label">
                <strong>Return</strong>
                <small>Get refund for items</small>
              </span>
            </label>
            <label className={`type-option ${requestType === 'exchange' ? 'active' : ''}`}>
              <input
                type="radio"
                value="exchange"
                checked={requestType === 'exchange'}
                onChange={(e) => setRequestType(e.target.value)}
              />
              <span className="type-label">
                <strong>Exchange</strong>
                <small>Replace with different items</small>
              </span>
            </label>
          </div>
        </div>

        <div className="items-selection">
          <h3>Select Items for {requestType === 'return' ? 'Return' : 'Exchange'}</h3>
          <div className="items-list">
            {(order.items || order.orderItems || []).map(item => (
              <div key={item.id} className="item-card">
                <label className="item-selector">
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item.id)}
                    onChange={(e) => handleItemSelection(item.id, e.target.checked)}
                  />
                  <div className="item-info">
                    <img src={item.product?.imageUrl || item.imageUrl} alt={item.product?.name || item.name} />
                    <div className="item-details">
                      <h4>{item.product?.name || item.name}</h4>
                      <p>Quantity: {item.quantity}</p>
                      <p>Price: ₹{item.price}</p>
                    </div>
                  </div>
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="reason-selection">
          <h3>Reason for {requestType === 'return' ? 'Return' : 'Exchange'}</h3>
          <div className="reason-options">
            {reasons[requestType].map(reasonOption => (
              <label key={reasonOption} className="reason-option">
                <input
                  type="radio"
                  value={reasonOption}
                  checked={reason === reasonOption}
                  onChange={(e) => setReason(e.target.value)}
                />
                {reasonOption}
              </label>
            ))}
          </div>
        </div>

        <div className="description-section">
          <h3>Additional Details (Optional)</h3>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide additional details about your request..."
            className="description-textarea"
            rows="4"
          />
        </div>

        <div className="images-section">
          <h3>Upload Images (Optional)</h3>
          <p>Upload photos to help us understand the issue better</p>
          
          <div className="image-upload">
            <input
              type="file"
              id="image-upload"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
            <label htmlFor="image-upload" className="upload-btn">
              📷 Add Photos ({images.length}/5)
            </label>
          </div>

          {images.length > 0 && (
            <div className="uploaded-images">
              {images.map((image, index) => (
                <div key={index} className="image-preview">
                  <img src={image.preview} alt={`Upload ${index + 1}`} />
                  <button onClick={() => removeImage(index)} className="remove-image">
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="submit-section">
          <div className="submit-info">
            <h4>What happens next?</h4>
            <ul>
              <li>We'll review your request within 24 hours</li>
              <li>You'll receive pickup instructions via email/SMS</li>
              <li>{requestType === 'return' ? 'Refund will be processed after item verification' : 'Replacement will be shipped after receiving returned item'}</li>
            </ul>
          </div>
          
          <button
            onClick={submitRequest}
            disabled={submitting || selectedItems.length === 0 || !reason}
            className="submit-request-btn"
          >
            {submitting ? 'Submitting...' : `Submit ${requestType === 'return' ? 'Return' : 'Exchange'} Request`}
          </button>
        </div>
      </div>
    </>
  );
};

export default ReturnExchange;