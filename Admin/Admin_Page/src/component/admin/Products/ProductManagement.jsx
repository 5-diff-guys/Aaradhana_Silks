import React, { useState, useEffect } from 'react';
import ProductForm from './ProductForm';
import Modal from '../../../shared/Modal';
import '../../../styles/ProductManagement.css';
import ADMIN_API_BASE_URL from '../../../config/api';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '', price: '', stock: '', category: '', description: ''
  });
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [discountEditId, setDiscountEditId] = useState(null);
  const [discountValue, setDiscountValue] = useState('');
  const [loading, setLoading] = useState(false);
  const size = 5;

  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      const res = await fetch(`${ADMIN_API_BASE_URL}/api/products?page=${page}&size=${size}`);
      const data = await res.json();
      if (data.length < size) setHasMore(false);
      setProducts(prev => page === 0 ? data : [...prev, ...data]);
    };
    fetchProducts();
  }, [page]);

  const handleAddProduct = async (productData) => {
    const token = localStorage.getItem("adminToken");
    try {
      const response = await fetch(`${ADMIN_API_BASE_URL}/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      if (!response.ok) {
        throw new Error("Failed to add product");
      }

      const addedProduct = await response.json();
      setProducts((prev) => [addedProduct, ...prev]);
      setShowAddProduct(false);
    } catch (error) {
      alert("Failed to add product");
      console.error(error);
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
  };

  const handleUpdateProduct = async (productData) => {
    const token = localStorage.getItem("adminToken");
    try {
      const response = await fetch(`${ADMIN_API_BASE_URL}/api/products/${editingProduct.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });
      if (!response.ok) {
        throw new Error("Failed to update product");
      }
      const updatedProduct = await response.json();
      setProducts(products.map(p => p.id === editingProduct.id ? updatedProduct : p));
      setEditingProduct(null);
      alert("Product updated successfully!");
    } catch (error) {
      alert("Failed to update product");
      console.error(error);
    }
  };

  const handleDelete = async (productId) => {
    try {
      const token = localStorage.getItem("adminToken");
      const res = await fetch(`${ADMIN_API_BASE_URL}/api/products/${productId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to delete product");
      setProducts(products.filter(p => p.id !== productId));
    } catch (err) {
      alert(err.message);
    }
  };

  // Discount logic with tick button
  const handleEditDiscount = (product) => {
    setDiscountEditId(product.id);
    setDiscountValue(product.discountPercentage ?? '');
  };

  const handleSaveDiscount = async (productId) => {
    if (discountValue === '' || discountValue < 0 || discountValue > 100) {
      alert('Please enter a valid discount percentage (0-100)');
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        alert('No authentication token found. Please login again.');
        return;
      }
      const response = await fetch(
        `${ADMIN_API_BASE_URL}/api/admin/products/${productId}/discount`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            discountPercentage: Number(discountValue),
            isDiscountActive: true
          })
        }
      );
      if (response.ok) {
        const result = await response.json();
        setProducts(products.map(product =>
          product.id === productId
            ? { ...product, ...result.product }
            : product
        ));
        setDiscountEditId(null);
        setDiscountValue('');
        alert('✅ Discount applied successfully!');
      } else {
        const error = await response.text();
        alert('❌ Failed to apply discount: ' + error);
      }
    } catch (error) {
      alert('❌ Error setting discount');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelDiscount = () => {
    setDiscountEditId(null);
    setDiscountValue('');
  };

  const handleLoadMore = () => {
    setPage(prev => prev + 1);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 className="page-title">Product Management</h2>
        <button
          onClick={() => setShowAddProduct(true)}
          className="btn btn-primary"
        >
          Add Product
        </button>
      </div>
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
                  {product.images && product.images.length > 0 && (
                    <img src={product.images[0]}
                      alt={product.name}
                      style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4, marginRight: 8 }}
                    />
                  )}
                  {product.name}
                </td>
                <td>₹{product.price}</td>
                <td>{product.stock}</td>
                <td>{product.category}</td>
                <td>
                  {discountEditId === product.id ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="number"
                        value={discountValue}
                        min="0"
                        max="100"
                        onChange={e => setDiscountValue(e.target.value)}
                        style={{ width: 60 }}
                        disabled={loading}
                      />
                      <button
                        onClick={() => handleSaveDiscount(product.id)}
                        disabled={loading}
                        style={{ color: 'green', fontWeight: 'bold', fontSize: 18, cursor: 'pointer', border: 'none', background: 'none' }}
                        title="Save"
                      >
                        ✓
                      </button>
                      <button
                        onClick={handleCancelDiscount}
                        disabled={loading}
                        style={{ color: 'red', fontWeight: 'bold', fontSize: 18, cursor: 'pointer', border: 'none', background: 'none' }}
                        title="Cancel"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {product.isDiscountActive && product.discountPercentage ? (
                        <>
                          <span>{product.discountPercentage}% OFF</span>
                          <span style={{ color: '#e53e3e', fontWeight: 'bold' }}>
                            ₹{product.discountedPrice}
                          </span>
                        </>
                      ) : (
                        <span>No discount</span>
                      )}
                      <button
                        onClick={() => handleEditDiscount(product)}
                        style={{ marginLeft: 8, cursor: 'pointer', border: 'none', background: 'none' }}
                        title="Edit Discount"
                      >
                        🏷️
                      </button>
                    </div>
                  )}
                </td>
                <td>
                  <span className={`badge ${product.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                    {product.status}
                  </span>
                </td>
                <td>
                  <button
                    className="btn btn-outline"
                    title="Edit"
                    onClick={() => handleEditProduct(product)}
                  >
                    ✏️
                  </button>
                  <button
                    className="btn btn-outline"
                    title="Delete"
                    onClick={() => handleDelete(product.id)}
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasMore && (
        <button className="btn btn-primary" onClick={handleLoadMore}>
          Load More
        </button>
      )}
      <Modal isOpen={showAddProduct} onClose={() => setShowAddProduct(false)}>
        <ProductForm
          formState={newProduct}
          setFormState={setNewProduct}
          onSubmit={handleAddProduct}
          onClose={() => setShowAddProduct(false)}
          title="Add New Product"
          submitText="Add Product"
        />
      </Modal>
      <Modal isOpen={!!editingProduct} onClose={() => setEditingProduct(null)}>
        <ProductForm
          formState={editingProduct}
          setFormState={setEditingProduct}
          onSubmit={handleUpdateProduct}
          onClose={() => setEditingProduct(null)}
          title="Edit Product"
          submitText="Update Product"
        />
      </Modal>
    </div>
  );
};

export default ProductManagement;