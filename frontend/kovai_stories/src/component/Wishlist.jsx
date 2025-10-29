import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Navbar from './nav';
import '../styles/Wishlist.css';
import API_BASE_URL from '../config/api';

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      
      if (!user || !user.id) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/users/${user.id}/wishlist`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Wishlist products:', data); // ✅ Debug log
        setWishlistItems(data);
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ ADD THIS FUNCTION - Same image processing logic as Home.jsx
  const getProductImage = (product) => {
    try {
      // Check if direct imageUrl exists
      if (product.imageUrl) {
        return product.imageUrl;
      }
      
      // Check for base64 image data (same as Home.jsx)
      if (product.images?.front?.data) {
        let base64Data = product.images.front.data;
        
        // Handle nested data structure
        if (typeof base64Data === 'object' && base64Data.data) {
          base64Data = base64Data.data;
        }
        
        // If it's a Buffer object with 'data' array
        if (Array.isArray(base64Data)) {
          // Convert array to base64 string
          const binaryString = base64Data.map(byte => String.fromCharCode(byte)).join('');
          base64Data = btoa(binaryString);
        }
        
        return `data:${product.images.front.contentType || 'image/jpeg'};base64,${base64Data}`;
      }
      
      // Check for images array
      if (product.images && Array.isArray(product.images) && product.images.length > 0) {
        return product.images[0];
      }
    } catch (error) {
      console.error('Error processing image for product:', product.name, error);
    }
    
    return 'https://via.placeholder.com/300x300?text=No+Image';
  };

  const removeFromWishlist = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));

      const response = await fetch(`${API_BASE_URL}/api/users/${user.id}/wishlist/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        setWishlistItems(prev => prev.filter(item => item.id !== productId));
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    alert(`${product.name} added to cart!`);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="wishlist-container">
          <div className="loading">Loading your wishlist...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="wishlist-container">
        <div className="wishlist-header">
          <h1>❤️ My Wishlist</h1>
          <p>{wishlistItems.length} items saved</p>
        </div>
        
        {wishlistItems.length === 0 ? (
          <div className="empty-wishlist">
            <div className="empty-icon">💔</div>
            <h3>Your wishlist is empty</h3>
            <p>Save items you love for later</p>
            <button onClick={() => navigate('/')} className="continue-shopping">
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlistItems.map(product => (
              <div key={product.id} className="wishlist-card">
                <div className="product-image">
                  {/* ✅ FIXED: Use the new getProductImage function */}
                  <img 
                    src={getProductImage(product)} 
                    alt={product.name}
                    onError={(e) => {
                      console.error('Image load error for:', product.name);
                      e.target.src = 'https://via.placeholder.com/300x300?text=Image+Error';
                    }}
                  />
                  <button 
                    className="remove-wishlist"
                    onClick={() => removeFromWishlist(product.id)}
                    title="Remove from wishlist"
                  >
                    ❤️
                  </button>
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="price">₹{product.price}</p>
                  <div className="product-actions">
                    <button 
                      className="add-to-cart-btn"
                      onClick={() => handleAddToCart(product)}
                    >
                      Add to Cart
                    </button>
                    <button 
                      className="view-product-btn"
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Wishlist;