import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./nav";
import TrendingCarousel from "./TrendingCarousel"; // ✅ ADD THIS IMPORT ONLY
import { useCart } from "../context/CartContext";
import "../styles/home.css";
import StarRating from "../review_components/StarRating/StarRating";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const apiUrl = "http://localhost:8089/";

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);

      try {
        // ✅ REMOVED: No token check - everyone can view products
        const response = await fetch(apiUrl + "api/products");

        if (!response.ok) throw new Error(`Failed to fetch products: ${response.status}`);

        const data = await response.json();
        setProducts(data);
        setAllProducts(data);
        
        const uniqueCategories = [...new Set(data.map(p => p.category).filter(Boolean))];
        setCategories(uniqueCategories);
        
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Add search and filter functionality
  useEffect(() => {
    let filtered = allProducts;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query) ||
        product.category?.toLowerCase().includes(query) ||
        product.brand?.toLowerCase().includes(query)
      );
    }

    // Apply category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    setProducts(filtered);
  }, [searchQuery, selectedCategory, allProducts]);

  // Handle advanced search navigation
  const handleAdvancedSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/search');
    }
  };

  // ✅ CHANGED: BUY button now redirects to product details page
  const handleBuyNow = (product) => {
    navigate(`/product/${product.id}`);
  };

  // ✅ NEW: Check login before viewing product details for purchase
  const handleViewDetails = (productId) => {
    // Anyone can view product details
    navigate(`/product/${productId}`);
  };

  if (loading) return <div className="loader-container"><div className="loader"></div></div>;
  if (error) return <div className="error-container"><h2>Error</h2><p>{error}</p></div>;

  return (
    <>
      <Navbar />
      <div className="home">
        
        {/* ✅ KEEP YOUR EXISTING PURPLE SEARCH SECTION - NO CHANGES */}
        <div className="home-search-section">
          <div className="search-header">
            <h1>Discover Amazing Products</h1>
            <p>Find exactly what you're looking for</p>
          </div>
          
          <div className="quick-search-container">
            <div className="search-input-wrapper">
              <input
                type="text"
                placeholder="Search products, brands, categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="quick-search-input"
                onKeyPress={(e) => e.key === 'Enter' && handleAdvancedSearch()}
              />
              
            </div>
            
            <div className="quick-filters">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="category-filter"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Search Results Info */}
          {(searchQuery || selectedCategory !== 'all') && (
            <div className="search-results-info">
              <p>
                Showing {products.length} products
                {searchQuery && <> for "<strong>{searchQuery}</strong>"</>}
                {selectedCategory !== 'all' && <> in <strong>{selectedCategory}</strong></>}
              </p>
              {(searchQuery || selectedCategory !== 'all') && (
                <button 
                  className="clear-search-btn"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* ✅ ADD CAROUSEL ONLY HERE - AFTER SEARCH SECTION */}
        <TrendingCarousel products={allProducts} />
        
        {/* ✅ KEEP YOUR EXISTING MAIN CONTENT - NO CHANGES */}
        <div className="main-content">
          <div className="section-title">
            <h2>All Products</h2>
          </div>
          
          {products.length === 0 && !loading ? (
            <div className="no-products-message">
              <h3>No products found</h3>
              <p>Try different keywords or browse all categories</p>
              <button 
                className="browse-all-btn"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
              >
                Browse All Products
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((product) => {
                // Handle different image formats
                let imageSrc = "https://via.placeholder.com/200?text=No+Image";
                
                try {
                  if (product.imageUrl) {
                    imageSrc = product.imageUrl;
                  } else if (product.images?.front?.data) {
                    // Handle base64 images stored in MongoDB Binary format
                    let base64Data = product.images.front.data;
                    
                    // Handle different base64 data formats
                    if (typeof base64Data === 'object' && base64Data.data) {
                      base64Data = base64Data.data;
                    }
                    
                    imageSrc = `data:${product.images.front.contentType};base64,${base64Data}`;
                  } else if (product.images && Array.isArray(product.images) && product.images.length > 0) {
                    imageSrc = product.images[0]; // Use first image from array
                  }
                } catch (error) {
                  console.error('Error processing image for product:', product.name, error);
                  imageSrc = "https://via.placeholder.com/200?text=Image+Error";
                }

                return (
                  <div key={product.id} className="product-card">
                    <div className="product-image-container" onClick={() => handleViewDetails(product.id)}>
                      <img src={imageSrc} alt={product.name} className="product-image" />
                      <div className="image-overlay">
                        <span>View Details</span>
                      </div>
                    </div>
                    <div className="product-info">
                      <h3 onClick={() => handleViewDetails(product.id)} className="product-title-clickable">{product.name}</h3>
                      <p className="product-brand">{product.brand}</p>
                      <p className="product-category">Category: {product.category}</p>
                    
                      
                      <div className="product-bottom">
                        <div className="product-price-section">
                          {/* ✅ SHOW DISCOUNT IF ACTIVE */}
                          <div style={{ textAlign: 'center', fontSize: 24, fontWeight: 'bold', margin: '12px 0' }}>
                            {product.isDiscountActive && product.discountedPrice && product.discountedPrice < product.price ? (
                              <>
                                <span style={{ textDecoration: 'line-through', color: '#888', fontSize: 16 }}>
                                  ₹{product.price}
                                </span>
                                <span style={{ color: '#e53e3e', fontWeight: 'bold', marginLeft: 8 }}>
                                  ₹{product.discountedPrice}
                                </span>
                                <span style={{ marginLeft: 8, fontSize: 14, background: '#f5f5f5', color: '#e53e3e', borderRadius: 4, padding: '2px 6px' }}>
                                  {product.discountPercentage}% OFF
                                </span>
                              </>
                            ) : (
                              <span>₹{product.price}</span>
                            )}
                          </div>
                          
                          <div style={{ textAlign: 'center', marginTop: 12 }}>
                            <button className="buy-btn" onClick={() => addToCart(product)}>
                              BUY
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
      </div>
    </>
  );
};

export default Home;