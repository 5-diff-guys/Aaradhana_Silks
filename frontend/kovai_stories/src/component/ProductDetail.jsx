import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/productDetail.css";
import StarRating from "../review_components/StarRating/StarRating";
import ReviewDisplay from "../review_components/ReviewDisplay/ReviewDisplay";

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

  const apiUrl = "http://localhost:8089/";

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
            `http://localhost:8089/api/users/${user.id}/wishlist/check/${product.id}`,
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
      const res = await fetch(`${apiUrl}api/products/${id}`);
      if (!res.ok) {
        throw new Error("Product not found");
      }
      const productData = await res.json();
      setProduct(productData);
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
    
    const images = [];
    
    try {
      // Handle base64 images stored in MongoDB format (front, back, etc.)
      if (typeof product.images === 'object' && !Array.isArray(product.images)) {
        // Check for front image
        if (product.images.front?.data) {
          let base64Data = product.images.front.data;
          if (typeof base64Data === 'object' && base64Data.data) {
            base64Data = base64Data.data;
          }
          images.push(`data:${product.images.front.contentType};base64,${base64Data}`);
        }
        
        // Check for back image
        if (product.images.back?.data) {
          let base64Data = product.images.back.data;
          if (typeof base64Data === 'object' && base64Data.data) {
            base64Data = base64Data.data;
          }
          images.push(`data:${product.images.back.contentType};base64,${base64Data}`);
        }
      }
      // Handle array of image URLs
      else if (Array.isArray(product.images)) {
        images.push(...product.images.filter(img => img));
      }
      
    } catch (error) {
      console.error('Error processing product images:', error);
    }
    
    // Return images or placeholder if none found
    return images.length > 0 ? images : ["https://via.placeholder.com/500x500/f8f9fa/666?text=Product+Image"];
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
          `http://localhost:8089/api/users/${user.id}/wishlist/${product.id}`,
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
          `http://localhost:8089/api/users/${user.id}/wishlist`,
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
      <div className="product-detail-content">
        {/* Product Images Section */}
        <div className="product-images-section">
          <div className="main-image-container">
            <img
              src={productImages[selectedImageIndex] || "https://via.placeholder.com/400x300?text=Product+Image"}
              alt={product.name}
              className="main-product-image"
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
            
            {/* ADD RATING HERE */}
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
              <div className="size-helper">
                <span>Size not available? <a href="#" className="notify-link">Notify Me</a></span>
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

          {/* Share Options */}
          <div className="share-section">
            <span>Share</span>
            <div className="share-icons">
              <a href="#" className="share-icon whatsapp">📱</a>
              <a href="#" className="share-icon facebook">📘</a>
              <a href="#" className="share-icon twitter">🐦</a>
              <a href="#" className="share-icon instagram">📷</a>
            </div>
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

          {/* Delivery Details */}
          <div className="delivery-section">
            <h3>Delivery Details</h3>
            <div className="pincode-check">
              <input
                type="text"
                placeholder="Enter Pincode"
                className="pincode-input"
              />
              <button className="check-button">CHECK</button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <ReviewDisplay productId={product.id} />

      {/* Back Button */}
      <button
        onClick={() => navigate("/home")}
        className="back-to-products"
      >
        ← Back to Products
      </button>
    </div>
  );
}

export default ProductDetail;