import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/productDetail.css";
import StarRating from "../review_components/StarRating/StarRating";
import ReviewDisplay from "../review_components/ReviewDisplay/ReviewDisplay";
import API_BASE_URL from '../config/api';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inWishlist, setInWishlist] = useState(false);

  // Edit Mode States
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    price: "",
    description: "",
    discountPercentage: "",
    isDiscountActive: false
  });

  useEffect(() => {
    fetchProduct();
  }, [id]);

  useEffect(() => {
    const checkWishlistStatus = async () => {
      const user = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');

      if (user && token && product) {
        try {
          const response = await fetch(
            `${API_BASE_URL}/api/users/${user.id}/wishlist/check/${product.id}`,
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            }
          );

          if (response.ok) {
            const data = await response.json();
            setInWishlist(data.inWishlist);
          }
        } catch (error) {
          console.error('Error checking wishlist:', error);
        }
      }
    };

    checkWishlistStatus();
  }, [product]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      if (!res.ok) {
        throw new Error("Product not found");
      }
      const productData = await res.json();
      setProduct(productData);
      
      // Initialize edit form with fetched data
      setEditForm({
        name: productData.name || "",
        price: productData.price || "",
        description: productData.description || "",
        discountPercentage: productData.discountPercentage || 0,
        isDiscountActive: productData.isDiscountActive || false
      });
      
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error("Failed to fetch product:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ UPDATED: Check login before adding to cart
  const handleAddToCart = async () => {
    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login to add items to cart');
      navigate('/login', {
        state: {
          from: `/product/${id}`,
          message: 'Please login to add items to cart'
        }
      });
      return;
    }

    if (!selectedSize && product.size && product.size.length > 0) {
      alert("Please select a size!");
      return;
    }

    const productToAdd = {
      ...product,
      selectedSize,
      selectedColor,
      quantity,
      price: getDisplayPrice(), // <-- Always use discounted price here
    };

    const success = await addToCart(productToAdd);
  };

  // ✅ UPDATED: Check login before buying
  const handleBuyNow = async () => {
    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login to purchase products');
      navigate('/login', {
        state: {
          from: `/product/${id}`,
          message: 'Please login to purchase products'
        }
      });
      return;
    }

    if (!selectedSize && product.size && product.size.length > 0) {
      alert("Please select a size!");
      return;
    }

    const productToAdd = {
      ...product,
      selectedSize,
      selectedColor,
      quantity,
      price: getDisplayPrice(), // <-- Always use discounted price here
    };

    await addToCart(productToAdd);
    navigate('/cart');
  };

  const handleSizeSelect = (size) => {
    setSelectedSize(size);
  };

  const handleColorSelect = (color) => {
    setSelectedColor(color);
  };

  const getProductImages = () => {
    if (!product || !product.images) {
      return ["https://via.placeholder.com/500x500/f8f9fa/666?text=Product+Image"];
    }

    // Handle both array and object formats
    if (Array.isArray(product.images)) {
      return product.images; // New format: ["url1", "url2"]
    } else if (product.images.front || product.images.back) {
      return [product.images.front, product.images.back].filter(Boolean); // Old format
    }

    return ["https://via.placeholder.com/500x500/f8f9fa/666?text=Product+Image"];
  };

  const productImages = getProductImages();

  const handleWishlistToggle = async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login to add to wishlist');
      navigate('/login');
      return;
    }

    try {
      if (inWishlist) {
        // Remove from wishlist
        const response = await fetch(
          `${API_BASE_URL}/api/users/${user.id}/wishlist/${product.id}`,
          {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.ok) {
          setInWishlist(false);
          alert('Removed from wishlist');
        }
      } else {
        // Add to wishlist
        const response = await fetch(
          `${API_BASE_URL}/api/users/${user.id}/wishlist`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId: product.id })
          }
        );

        if (response.ok) {
          setInWishlist(true);
          alert('Added to wishlist');
        }
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error);
      alert('Failed to update wishlist');
    }
  };

  const getDisplayPrice = () => {
    if (!product) return 0;
    // Use discountedPrice if discount is active and discountedPrice < price
    if (product.isDiscountActive && product.discountedPrice && product.discountedPrice < product.price) {
      return product.discountedPrice;
    }
    return product.price;
  };

  // --- Edit Functionality ---

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    if (!token) {
        alert("You must be logged in as Admin to update products.");
        return;
    }

    try {
        const updatedProduct = {
            ...product,
            name: editForm.name,
            description: editForm.description,
            price: Number(editForm.price),
            discountPercentage: Number(editForm.discountPercentage),
            isDiscountActive: editForm.isDiscountActive
        };

        const response = await fetch(`${API_BASE_URL}/api/products/${product.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(updatedProduct)
        });

        if (response.ok) {
            const data = await response.json();
            setProduct(data);
            setIsEditing(false);
            alert("Product updated successfully!");
        } else {
            if (response.status === 403) {
                alert("Permission Denied: You need Admin privileges to update products.");
            } else {
                alert("Failed to update product.");
            }
        }
    } catch (error) {
        console.error("Error updating product:", error);
        alert("An error occurred while updating.");
    }
  };

  if (loading) {
    return (
      <div className="product-detail-loading">
        <div className="loading-spinner"></div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="product-detail-error">
        <h2>Product Not Found</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/home")} className="back-button">
          Back to Products
        </button>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="product-detail-container">
      {/* Back to Products Button */}
      <button
        onClick={() => navigate("/home")}
        className="back-to-products"
      >
        ← Back to Products
      </button>

      {/* Edit Modal */}
      {isEditing && (
        <div className="edit-modal-overlay">
          <div className="edit-modal">
            <h2>Edit Product Details</h2>
            <form onSubmit={handleSaveProduct}>
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div className="form-group">
                  <label>Price (₹):</label>
                  <input
                  type="number"
                  name="price"
                  value={editForm.price}
                  onChange={handleEditChange}
                  required
                  />
              </div>
              <div className="form-group">
                <label>Description:</label>
                <textarea
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                />
              </div>
              
              <div className="discount-section" style={{marginTop: '15px', padding: '10px', border: '1px solid #eee', borderRadius: '4px'}}>
                  <h4 style={{marginBottom: '10px'}}>Discount Settings</h4>
                  <div className="form-group" style={{display: 'flex', alignItems: 'center', marginBottom: '10px'}}>
                      <label style={{marginRight: '10px', marginBottom: 0}}>Activate Discount?</label>
                      <input
                          type="checkbox"
                          name="isDiscountActive"
                          checked={editForm.isDiscountActive}
                          onChange={handleEditChange}
                          style={{width: 'auto'}}
                      />
                  </div>
                  {editForm.isDiscountActive && (
                      <div className="form-group">
                          <label>Discount Percentage (%):</label>
                          <input
                              type="number"
                              name="discountPercentage"
                              value={editForm.discountPercentage}
                              onChange={handleEditChange}
                              min="0"
                              max="100"
                          />
                          <small>
                              Discounted Price: ₹
                              {Math.round(editForm.price - (editForm.price * editForm.discountPercentage / 100))}
                          </small>
                      </div>
                  )}
              </div>

              <div className="modal-actions">
                <button type="submit" className="save-btn">Save Changes</button>
                <button type="button" onClick={() => setIsEditing(false)} className="cancel-btn">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add double click handler to the main content area */}
      <div 
        className="product-detail-content" 
        onDoubleClick={() => {
            setIsEditing(true);
        }}
        title="Double click to edit (Admins only)"
      >
        {/* Product Images Section */}
        <div className="product-images-section">
          <div className="main-image-container">
            <img
              src={productImages[selectedImageIndex]}
              alt={product.name}
              loading="lazy"
              className="product-detail-image"
            />
          </div>

          {productImages.length > 1 && (
            <div className="image-thumbnails">
              {productImages.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`${product.name} ${index + 1}`}
                  className={`thumbnail ${index === selectedImageIndex ? 'active' : ''}`}
                  onClick={() => setSelectedImageIndex(index)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Product Info Section */}
        <div className="product-info-section">
          <div className="product-header">
            <h1 className="product-title">{product.name}</h1>
            <p className="product-category">{product.category}</p>
            <p className="product-brand">{product.brand}</p>

            <div className="product-rating">
              <StarRating rating={product.averageRating || 0} size="medium" />
              <span className="reviews-count">
                ({product.totalReviews || 0} reviews)
              </span>
            </div>
          </div>

          <div className="product-detail-price-section">
            {product.isDiscountActive && product.discountedPrice && product.discountedPrice < product.price ? (
              <>
                <span className="original-price" style={{ textDecoration: 'line-through', color: '#888' }}>
                  ₹{product.price}
                </span>
                <span className="discounted-price" style={{ color: '#e53e3e', fontWeight: 'bold', marginLeft: 8 }}>
                  ₹{product.discountedPrice}
                </span>
                <span className="discount-badge" style={{ marginLeft: 8 }}>
                  {product.discountPercentage}% OFF
                </span>
              </>
            ) : (
              <span className="regular-price">₹{product.price}</span>
            )}
          </div>

          {/* Color Selection */}
          {product.colors && product.colors.length > 0 && (
            <div className="color-selection">
              <h3>Available Colors:</h3>
              <div className="color-options">
                {product.colors.map((color, index) => (
                  <div
                    key={index}
                    className={`color-option ${selectedColor === color ? 'selected' : ''}`}
                    onClick={() => handleColorSelect(color)}
                  >
                    <span className="color-name">{color}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Size Selection */}
          {product.size && product.size.length > 0 && (
            <div className="size-selection">
              <h3>Please select a size:</h3>
              <div className="size-options">
                {product.size.map((size, index) => (
                  <button
                    key={index}
                    className={`size-button ${selectedSize === size ? 'selected' : ''}`}
                    onClick={() => handleSizeSelect(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selection */}
          <div className="quantity-selection">
            <label htmlFor="quantity">Quantity:</label>
            <select
              id="quantity"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value))}
              className="quantity-select"
            >
              {[1, 2, 3, 4, 5].map(num => (
                <option key={num} value={num}>{num}</option>
              ))}
            </select>
          </div>

          {/* Selection Summary */}
          <div className="selection-summary">
            <h4>Your Selection:</h4>
            <div className="selection-details">
              <span className="selection-item">
                <strong>Quantity:</strong> {quantity}
              </span>
              {selectedSize && (
                <span className="selection-item">
                  <strong>Size:</strong> {selectedSize}
                </span>
              )}
              {selectedColor && (
                <span className="selection-item">
                  <strong>Color:</strong> {selectedColor}
                </span>
              )}
              <span className="selection-item">
                <strong>Total:</strong> ₹{(getDisplayPrice() * quantity).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="product-actions">
            <button
              onClick={handleAddToCart}
              className="add-to-cart-btn"
            >
              ADD TO CART
            </button>
            <button
              onClick={handleBuyNow}
              className="buy-now-btn"
            >
              BUY NOW
            </button>
            <button
              onClick={handleWishlistToggle}
              className="wishlist-btn"
            >
              {inWishlist ? '❤️ IN WISHLIST' : '♡ ADD TO WISHLIST'}
            </button>
          </div>  

          {/* Product Details */}
          <div className="product-details">
            <div className="detail-section">
              <h3>Product Details</h3>
              <div className="detail-info">
                <p><strong>Material & Care:</strong></p>
                <p>{product.material || "100% Cotton"}</p>
                <p>{product.care || "Machine Wash"}</p>

                {product.fit && <p><strong>Fit:</strong> {product.fit}</p>}

                <p><strong>Country of Origin:</strong> {product.countryOfOrigin || "India (and proud)"}</p>

                {product.manufacturer && (
                  <p><strong>Manufactured & Sold By:</strong> {product.manufacturer}</p>
                )}

                {product.description && (
                  <p><strong>Description:</strong> {product.description}</p>
                )}

                <p><strong>Return Policy:</strong></p>
                <p>This product is eligible for return or exchange under our 30-day return or exchange policy. No questions asked.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ReviewDisplay productId={product.id} />
    </div>
  );
}

export default ProductDetail;