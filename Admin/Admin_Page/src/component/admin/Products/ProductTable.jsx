import React from 'react';
import { Edit, Trash2 } from 'lucide-react';

const ProductTable = ({ products, handleEditProduct, handleDeleteProduct, handleDiscountChange }) => {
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
                {/* Show image if available */}
                {product.images?.main && (
                  <img
                    src={product.images.main}
                    alt={product.name}
                    style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4, marginRight: 8 }}
                  />
                )}
                <span className="product-name">{product.name}</span>
              </td>
              <td>
                ${product.price}
                {product.discount > 0 && (
                  <div className="discounted-price">
                    ${(product.price * (1 - product.discount / 100)).toFixed(2)}
                  </div>
                )}
              </td>
              <td>
                <span className={product.stock < 10 ? 'low-stock' : ''}>
                  {product.stock}
                </span>
              </td>
              <td>{product.category}</td>
              <td>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={product.discount}
                  onChange={(e) => handleDiscountChange(product.id, parseInt(e.target.value) || 0)}
                  className="form-input"
                  style={{ width: 100, textAlign: 'center' }}
                />
                <span className="discount-percent">%</span>
              </td>
              <td>
                <span className={`badge ${product.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                  {product.status}
                </span>
              </td>
              <td>
                <button
                  onClick={() => handleEditProduct(product)}
                  className="btn btn-outline"
                  title="Edit"
                >
                  <Edit className="icon" />
                </button>
                <button
                  onClick={() => handleDeleteProduct(product.id)}
                  className="btn btn-outline"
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