import React, { useState, useEffect } from 'react';
import ProductForm from './ProductForm';
import Modal from '../../../shared/Modal';
import '../../../styles/ProductManagement.css';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '', price: '', stock: '', category: '', description: ''
  });
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const size = 5;

  // Fetch products from backend
  useEffect(() => {
    fetch(`http://localhost:8089/api/products?page=${page}&size=${size}`)
      .then(res => res.json())
      .then(data => {
        if (data.length < size) setHasMore(false);
        setProducts(prev => {
          const ids = new Set(prev.map(p => p.id));
          const newProducts = data.filter(p => !ids.has(p.id));
          return [...prev, ...newProducts];
        });
      })
      .catch(err => console.error('Failed to fetch products:', err));
  }, [page]);

  const handleAddProduct = () => {
    if (newProduct.name && newProduct.price && newProduct.stock && newProduct.category) {
      const product = {
        name: newProduct.name,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock),
        category: newProduct.category,
        discount: 0,
        status: 'active'
      };
      fetch('http://localhost:8089/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      })
        .then(res => res.json())
        .then(addedProduct => {
          setProducts(prev => [addedProduct, ...prev]);
          setNewProduct({ name: '', price: '', stock: '', category: '', description: '' });
          setShowAddProduct(false);
        })
        .catch(err => {
          alert('Failed to add product');
          console.error(err);
        });
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
  };

  const handleUpdateProduct = () => {
    setProducts(products.map(p => p.id === editingProduct.id ? editingProduct : p));
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const handleDelete = async (productId) => {
    try {
      const token = localStorage.getItem("token"); // Get token from storage
      const res = await fetch(`http://localhost:8089/api/products/${productId}`, {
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

  const handleDiscountChange = async (productId, discount) => {
    try {
      const token = localStorage.getItem("token");
      
      // ✅ Debug: Check if token exists
      if (!token) {
        alert('No authentication token found. Please login again.');
        return;
      }

      console.log('Token:', token); // Debug log
      console.log('Product ID:', productId); // Debug log
      console.log('Discount:', discount); // Debug log

      const response = await fetch(`http://localhost:8089/api/products/${productId}/discount`, {
        method: 'PUT',
        headers: {
          "Authorization": `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ discount: discount })
      });

      // ✅ Better error handling
      if (response.status === 403) {
        alert('Access denied. Admin privileges required.');
        return;
      }

      if (response.status === 401) {
        alert('Session expired. Please login again.');
        // Redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('admin');
        window.location.href = '/admin/login';
        return;
      }

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Server error: ${errorData}`);
      }

      const result = await response.json();
      console.log('Success:', result);

      // Update local state
      setProducts(products.map(product => 
        product.id === productId 
          ? { ...product, discount: discount }
          : product
      ));

      alert(`Discount updated successfully!`);

    } catch (error) {
      console.error('Error updating discount:', error);
      alert('Failed to update discount: ' + error.message);
    }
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
                  {product.images?.main && (
                    <img
                      src={product.images.main}
                      alt={product.name}
                      style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4, marginRight: 8 }}
                    />
                  )}
                  {product.name}
                </td>
                <td>${product.price}</td>
                <td>{product.stock}</td>
                <td>{product.category}</td>
                <td>
                  <input 
                    className="form-input" 
                    type="number" 
                    value={product.discount} 
                    onChange={(e) => handleDiscountChange(product.id, parseInt(e.target.value))} 
                    style={{ width: 100 }} 
                  />
                  %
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
                    onClick={() => handleDelete(product.id)} // <-- Use handleDelete here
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
        <button className="btn btn-primary" onClick={() => setPage(page + 1)}>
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