import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./nav";
import TrendingCarousel from "./TrendingCarousel";
import { useCart } from "../context/CartContext";
import "../styles/home.css";

import API_BASE_URL from '../config/api';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const PRODUCTS_PER_PAGE = 15;

  // ✅ Fetch initial products with server-side pagination
  useEffect(() => {
    const fetchInitialProducts = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch first page of products (15 items)
        const response = await fetch(
          `${API_BASE_URL}/api/products?page=${page}&size=${PRODUCTS_PER_PAGE}`
        );

        if (!response.ok) throw new Error(`Failed to fetch products: ${response.status}`);

        const data = await response.json();
        setProducts(data);
        setFilteredProducts(data);

        // Fetch categories separately (lightweight request)
        const categoriesResponse = await fetch(`${API_BASE_URL}/api/products/categories`);
        if (categoriesResponse.ok) {
          const categoriesData = await categoriesResponse.json();
          setCategories(categoriesData.categories || []);
        }

        // Check if there are more products
        setHasMore(data.length === PRODUCTS_PER_PAGE);
        setTotalProducts(data.length);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialProducts();
  }, []);

  // ✅ Apply search and filter on client-side (for already loaded products)
  useEffect(() => {
    let filtered = products;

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

    setFilteredProducts(filtered);
  }, [searchQuery, selectedCategory, products]);

  // Handle advanced search navigation
  const handleAdvancedSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/search');
    }
  };

  // ✅ BUY button redirects to product details page
  const handleBuyNow = (product) => {
    navigate(`/product/${product.id}`);
  };

  // ✅ View product details
  const handleViewDetails = (productId) => {
    navigate(`/product/${productId}`);
  };

  // ✅ Load more products from server
  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const response = await fetch(
        `${API_BASE_URL}/api/products?page=${nextPage}&size=${PRODUCTS_PER_PAGE}`
      );

      if (!response.ok) throw new Error('Failed to load more products');

      const newProducts = await response.json();

      if (newProducts.length > 0) {
        setProducts(prev => [...prev, ...newProducts]);
        setPage(nextPage);
        setHasMore(newProducts.length === PRODUCTS_PER_PAGE);
        setTotalProducts(prev => prev + newProducts.length);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error('Error loading more products:', err);
      setError('Failed to load more products');
    } finally {
      setLoadingMore(false);
    }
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
                Showing {filteredProducts.length} products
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
        <TrendingCarousel products={products} />

        {/* ✅ KEEP YOUR EXISTING MAIN CONTENT - NO CHANGES */}
        <div className="main-content">
          <div className="section-title">
            <h2>All Products</h2>
          </div>

          {filteredProducts.length === 0 && !loading ? (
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
            <>
              <div className="product-grid">
                {filteredProducts.map((product) => {
                  // Handle different image formats
                  let imageSrc;
                  if (Array.isArray(product.images) && product.images.length > 0) {
                    imageSrc = product.images[0]; // New format
                  } else if (product.images?.front) {
                    imageSrc = product.images.front; // Old format
                  } else {
                    imageSrc = "https://via.placeholder.com/300x300?text=No+Image";
                  }
                  return (
                    <div key={product.id} className="product-card">
                      <div className="product-image-container" onClick={() => handleViewDetails(product.id)}>
                        <img src={imageSrc} alt={product.name} className="product-image" loading="lazy" />
                        <div className="image-overlay">
                          <span>View Details</span>
                        </div>
                      </div>
                      <div className="product-info">
                        <h3 onClick={() => handleViewDetails(product.id)} className="product-title-clickable">{product.name}</h3>
                        <p className="product-brand">{product.brand}</p>
                        {/* <p className="product-category">Category: {product.category}</p> */}


                        <div className="product-bottom">
                          <div className="product-price-section">
                            <span className="original-price">₹{product.price}</span>
                            <span className="discounted-price">₹{product.discountedPrice}</span>
                          </div>
                          <div className="discount-badges-wrapper">
                            <span className="discount-badge">{product.discountPercentage}%</span>
                            <span className="off-badge">OFF</span>
                          </div>
                          <div className="product-card-actions">
                            <button className="buy-btn" onClick={() => handleBuyNow(product)}>
                              BUY
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* ✅ Show Load More only when: no search/filter active AND there are more products */}
              {!searchQuery && selectedCategory === 'all' && hasMore && (
                <div className="load-more-container">
                  <p className="showing-count">
                    Showing {totalProducts} products
                  </p>
                  <button
                    className="load-more-btn"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                  >
                    {loadingMore ? 'Loading...' : 'Load More Products'}
                  </button>
                </div>
              )}
              {/* ✅ Show message when all products are loaded */}
              {!searchQuery && selectedCategory === 'all' && !hasMore && totalProducts > 0 && (
                <div className="load-more-container">
                  <p className="showing-count">
                    All {totalProducts} products loaded
                  </p>
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </>
  );
};
export default Home;