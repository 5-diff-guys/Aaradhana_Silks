import React, { useState, useEffect } from 'react';
import ProductForm from './ProductForm';
import Modal from '../../../shared/Modal';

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

  const handleDiscountChange = (id, discount) => {
    // Update in backend
    fetch(`http://localhost:8089/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ discount }) // send only the changed field or the whole product object as needed
    })
      .then(res => res.json())
      .then(updatedProduct => {
        setProducts(products.map(p => p.id === id ? { ...p, discount: updatedProduct.discount } : p));
      });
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