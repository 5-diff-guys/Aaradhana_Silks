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

  const apiUrl = "https://kovai-stories.onrender.com/";

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("token");
        const response = await fetch(apiUrl + "api/products", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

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
              <button 
                className="search-btn"
                onClick={handleAdvancedSearch}
              >
                🔍
              </button>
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
              
              <button 
                className="advanced-search-btn"
                onClick={() => navigate('/search')}
              >
                Advanced Search
              </button>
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
          <div className="product-grid">
            {products.map((product) => {
              let imageSrc = product.imageUrl || (product.images?.front
                ? `data:${product.images.front.contentType};base64,${product.images.front.data.data}`
                : "https://via.placeholder.com/200");

              return (
                <div key={product.id} className="product-card">
                  <img src={imageSrc} alt={product.name} className="product-image" />
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p>{product.brand}</p>
                    <p>Category: {product.category}</p>
                    <div className="product-footer">
                      <span>₹{product.price}</span>
                      <button className="add-to-cart-btn" onClick={() => addToCart(product)}>Add to Cart</button>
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