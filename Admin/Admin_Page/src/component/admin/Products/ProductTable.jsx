import React, { useState } from 'react';
import './ProductTable.css';

const ProductTable = ({ products, onEdit, onDelete, onRefresh }) => {
  const [discountProductId, setDiscountProductId] = useState(null);
  const [discountValue, setDiscountValue] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSetDiscount = async (productId) => {
    if (!discountValue || discountValue < 0 || discountValue > 100) {
      alert('Please enter a valid discount percentage (0-100)');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(
        `http://localhost:8089/api/products/admin/${productId}/discount?discountPercentage=${discountValue}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        alert('✅ Discount applied successfully!');
        setDiscountProductId(null);
        setDiscountValue('');
        onRefresh(); // Refresh product list
      } else {
        const error = await response.text();
        alert('❌ Failed to apply discount: ' + error);
      }
    } catch (error) {
      console.error('Error setting discount:', error);
      alert('❌ Error setting discount');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveDiscount = async (productId) => {
    if (!window.confirm('Are you sure you want to remove the discount?')) {
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(
        `http://localhost:8089/api/products/admin/${productId}/discount`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.ok) {
        alert('✅ Discount removed successfully!');
        onRefresh();
      } else {
        alert('❌ Failed to remove discount');
      }
    } catch (error) {
      console.error('Error removing discount:', error);
      alert('❌ Error removing discount');
    } finally {
      setLoading(false);
    }
  };

  const handleEditDiscount = (product) => {
    setDiscountProductId(product.id);
    setDiscountValue(product.discountPercentage || '');
  };

  return (
    <div className="product-table-container">
      <table className="product-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Brand</th>
            <th>Category</th>
            <th>Original Price</th>
            <th>Discount</th>
            <th>Final Price</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(product => (
            <tr key={product.id}>
              <td>
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="product-thumbnail"
                />
              </td>
              <td>{product.name}</td>
              <td>{product.brand}</td>
              <td>{product.category}</td>
              <td>₹{product.price?.toFixed(2)}</td>
              <td>
                {product.isDiscounted ? (
                  <span className="discount-badge">{product.discountPercentage}% OFF</span>
                ) : (
                  <span className="no-discount">No discount</span>
                )}
              </td>
              <td>
                {product.isDiscounted ? (
                  <span className="final-price">₹{product.discountedPrice?.toFixed(2)}</span>
                ) : (
                  <span>₹{product.price?.toFixed(2)}</span>
                )}
              </td>
              <td>{product.stock || 0}</td>
              <td>
                {discountProductId === product.id ? (
                  <div className="discount-input-group">
                    <input
                      type="number"
                      placeholder="Discount %"
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                      min="0"
                      max="100"
                      className="discount-input"
                      disabled={loading}
                    />
                    <button 
                      onClick={() => handleSetDiscount(product.id)}
                      className="btn-apply"
                      disabled={loading}
                    >
                      {loading ? '...' : '✓'}
                    </button>
                    <button 
                      onClick={() => setDiscountProductId(null)}
                      className="btn-cancel"
                      disabled={loading}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="action-buttons">
                    <button 
                      onClick={() => handleEditDiscount(product)}
                      className="btn-discount"
                      title={product.isDiscounted ? 'Edit Discount' : 'Add Discount'}
                    >
                      {product.isDiscounted ? '🏷️ Edit' : '🏷️ Add'}
                    </button>
                    {product.isDiscounted && (
                      <button 
                        onClick={() => handleRemoveDiscount(product.id)}
                        className="btn-remove-discount"
                        title="Remove Discount"
                      >
                        🗑️
                      </button>
                    )}
                    <button onClick={() => onEdit(product)} className="btn-edit">✏️</button>
                    <button onClick={() => onDelete(product.id)} className="btn-delete">🗑️</button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;