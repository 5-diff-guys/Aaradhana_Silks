import React from 'react';
import { Edit, Trash2 } from 'lucide-react';
import '../../../styles/ProductManagement.css';

const ProductTable = ({ products, handleEditProduct, handleDeleteProduct, handleDiscountChange }) => {
  const calculateDiscountedPrice = (originalPrice, discountPercent) => {
    return (originalPrice * (1 - discountPercent / 100)).toFixed(2);
  };

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Category</th>
            <th>Discount</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(product => (
            <tr key={product.id}>
              <td>
                {product.images?.main && (
                  <img
                    src={product.images.main}
                    alt={product.name}
                    className="product-image"
                  />
                )}
                <span className="product-name">{product.name}</span>
              </td>
              <td className="price-cell">
                {/* Show discounted price if discount exists */}
                {product.discount > 0 ? (
                  <div className="price-with-discount">
                    <span className="original-price">${product.price}</span>
                    <span className="discounted-price">
                      ${calculateDiscountedPrice(product.price, product.discount)}
                    </span>
                    <span className="discount-badge">-{product.discount}%</span>
                  </div>
                ) : (
                  <span className="regular-price">${product.price}</span>
                )}
              </td>
              <td>
                <span className={product.stock < 10 ? 'low-stock' : ''}>
                  {product.stock}
                </span>
              </td>
              <td>{product.category}</td>
              <td className="discount-input-cell">
                <div className="discount-input-wrapper">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={product.discount || 0}
                    onChange={(e) => handleDiscountChange(product.id, parseInt(e.target.value) || 0)}
                    className="discount-input"
                  />
                  <span className="percent-symbol">%</span>
                </div>
              </td>
              <td>
                <span className={`badge ${product.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                  {product.status}
                </span>
              </td>
              <td className="actions-cell">
                <button
                  onClick={() => handleEditProduct(product)}
                  className="btn btn-outline action-btn"
                  title="Edit"
                >
                  <Edit className="icon" />
                </button>
                <button
                  onClick={() => handleDeleteProduct(product.id)}
                  className="btn btn-outline action-btn"
                  title="Delete"
                >
                  <Trash2 className="icon" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;