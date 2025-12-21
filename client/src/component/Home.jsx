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

  // ⚡ PERFORMANCE OPTIMIZATION: Progressive product loading
  // Fetch products in batches and display them immediately as they arrive
  useEffect(() => {
    const fetchProductsProgressively = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch products in larger batches (5 at a time) to reduce API calls
        const BATCH_SIZE = 5;
        const loadedProducts = [];
        let currentBatch = 0;

        // Start fetching categories in parallel (don't wait for it)
        fetch(`${API_BASE_URL}/api/products/categories`)
          .then(res => res.ok ? res.json() : null)
          .then(data => {
            if (data?.categories) {
              setCategories(data.categories);
            }
          })
          .catch(err => console.log('Categories fetch failed:', err));

        // Fetch products in batches
        while (loadedProducts.length < PRODUCTS_PER_PAGE) {
          try {
            const response = await fetch(
              `${API_BASE_URL}/api/products?page=${currentBatch}&size=${BATCH_SIZE}`
            );

            if (!response.ok) {
              // If we get an error, stop loading
              if (response.status === 404 || response.status === 204) {
                setHasMore(false);
                break;
              }
              throw new Error(`Failed to fetch batch ${currentBatch}`);
            }

            const batchData = await response.json();

            // If no products returned, we've reached the end
            if (!batchData || batchData.length === 0) {
              setHasMore(false);
              break;
            }

            // Add batch to loaded products
            loadedProducts.push(...batchData);

            // ⚡ Update UI immediately as each batch loads
            setProducts([...loadedProducts]);
            setFilteredProducts([...loadedProducts]);
            setTotalProducts(loadedProducts.length);

            // If we got fewer products than requested, no more products available
            if (batchData.length < BATCH_SIZE) {
              setHasMore(false);
              break;
            }

            currentBatch++;

            // Stop if we've loaded enough for the first page
            if (loadedProducts.length >= PRODUCTS_PER_PAGE) {
              setHasMore(true);
              break;
            }

          } catch (err) {
            console.error(`Failed to fetch batch ${currentBatch}:`, err);
            // If first batch fails, show error
            if (currentBatch === 0) {
              throw err;
            }
            // Otherwise, just stop loading more
            break;
          }
        }

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProductsProgressively();
  }, []);

  // ⚡ Server-side search - searches entire database, not just loaded products
  useEffect(() => {
    // Debounce search to avoid too many API calls
    const searchTimeout = setTimeout(async () => {
      // If there's a search query or category filter, fetch from server
      if (searchQuery.trim() || selectedCategory !== 'all') {
        try {
          setLoading(true);

          // Build search URL with query parameters
          let searchUrl = `${API_BASE_URL}/api/products/search?`;

          if (searchQuery.trim()) {
            searchUrl += `query=${encodeURIComponent(searchQuery)}&`;
          }

          if (selectedCategory !== 'all') {
            searchUrl += `category=${encodeURIComponent(selectedCategory)}&`;
          }

          const response = await fetch(searchUrl);

          console.log('🔍 SEARCHING DATABASE with URL:', searchUrl);

          if (response.ok) {
            const searchData = await response.json();
            // Backend returns {products: [...], totalItems: N, ...}
            const searchResults = searchData.products || searchData;
            console.log('✅ Database search returned', searchResults.length, 'products');
            setFilteredProducts(searchResults);
          } else {
            // If search endpoint doesn't exist, fall back to client-side filtering
            console.log('Server search not available, using client-side filter');
            let filtered = products;

            if (searchQuery.trim()) {
              const query = searchQuery.toLowerCase();
              filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(query) ||
                product.description?.toLowerCase().includes(query) ||
                product.category?.toLowerCase().includes(query) ||
                product.brand?.toLowerCase().includes(query)
              );
            }

            if (selectedCategory !== 'all') {
              filtered = filtered.filter(product => product.category === selectedCategory);
            }

            setFilteredProducts(filtered);
          }
        } catch (err) {
          console.error('Search failed:', err);
          // Fall back to showing all loaded products
          setFilteredProducts(products);
        } finally {
          setLoading(false);
        }
      } else {
        // No search/filter - show all loaded products
        setFilteredProducts(products);
      }
    }, 3000); // Wait 1 second after user stops typing

    return () => clearTimeout(searchTimeout);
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
                onClick={async () => {
                  // Clear search and category
                  setSearchQuery('');
                  setSelectedCategory('all');

                  // Reload products progressively
                  setLoading(true);
                  const BATCH_SIZE = 5;
                  const loadedProducts = [];
                  let currentBatch = 0;

                  try {
                    // Keep loading until no more products (load ALL products)
                    while (true) {
                      const response = await fetch(
                        `${API_BASE_URL}/api/products?page=${currentBatch}&size=${BATCH_SIZE}`
                      );

                      if (!response.ok || response.status === 404) break;

                      const batchData = await response.json();
                      if (!batchData || batchData.length === 0) break;

                      loadedProducts.push(...batchData);
                      setProducts([...loadedProducts]);
                      setFilteredProducts([...loadedProducts]);
                      setTotalProducts(loadedProducts.length);

                      // If we got fewer products than requested, we've reached the end
                      if (batchData.length < BATCH_SIZE) {
                        setHasMore(false);
                        break;
                      }

                      currentBatch++;
                    }

                    // All products loaded, hide "Load More" button
                    setHasMore(false);
                  } catch (err) {
                    console.error('Failed to reload products:', err);
                  } finally {
                    setLoading(false);
                  }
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