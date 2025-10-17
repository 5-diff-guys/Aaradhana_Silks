import React, { useState, useEffect } from 'react';
import SearchAndFilter from './SearchAndFilter';
import Navbar from './nav'; // Import your existing navbar
import '../styles/EnhancedProductList.css';

const EnhancedProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalItems: 0,
    pageSize: 12
  });
  const [currentFilters, setCurrentFilters] = useState({
    query: '',
    category: 'all',
    minPrice: '',
    maxPrice: '',
    sortBy: 'name',
    sortDir: 'asc'
  });

  useEffect(() => {
    searchProducts('', {
      category: 'all',
      minPrice: '',
      maxPrice: '',
      sortBy: 'name',
      sortDir: 'asc'
    });
  }, []);

  const searchProducts = async (query = '', filters = {}, page = 0) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        size: pagination.pageSize.toString(),
        sortBy: filters.sortBy || 'name',
        sortDir: filters.sortDir || 'asc'
      });

      if (query && query.trim()) {
        params.append('query', query.trim());
      }
      if (filters.category && filters.category !== 'all') {
        params.append('category', filters.category);
      }
      if (filters.minPrice && filters.minPrice !== '') {
        params.append('minPrice', filters.minPrice);
      }
      if (filters.maxPrice && filters.maxPrice !== '') {
        params.append('maxPrice', filters.maxPrice);
      }

      const response = await fetch(`http://localhost:8089/api/products/search?${params}`);
      const data = await response.json();

      if (response.ok) {
        setProducts(data.products || []);
        setPagination({
          currentPage: data.currentPage,
          totalPages: data.totalPages,
          totalItems: data.totalItems,
          pageSize: data.pageSize
        });
        setCurrentFilters({ query, ...filters });
      } else {
        console.error('Search failed:', data.message);
        setProducts([]);
      }
    } catch (error) {
      console.error('Error searching products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query, filters) => {
    searchProducts(query, filters, 0);
  };

  const handleFiltersChange = (filters) => {
    searchProducts(currentFilters.query, filters, 0);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < pagination.totalPages) {
      searchProducts(currentFilters.query, currentFilters, newPage);
    }
  };

  const addToCart = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      if (!token || !user.id) {
        alert('Please login to add items to cart');
        return;
      }

      const response = await fetch(`http://localhost:8089/api/users/${user.id}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          productId: productId,
          quantity: 1
        })
      });

      if (response.ok) {
        alert('Product added to cart successfully!');
      } else {
        alert('Failed to add product to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Error adding product to cart');
    }
  };

  return (
    <>
      <Navbar />
      <div className="enhanced-product-list">
        <SearchAndFilter 
          onSearch={handleSearch}
          onFiltersChange={handleFiltersChange}
        />

        <div className="results-header">
          <div className="results-info">
            {loading ? (
              <span>Searching...</span>
            ) : (
              <span>
                Showing {products.length} of {pagination.totalItems} products
                {currentFilters.query && (
                  <> for "<strong>{currentFilters.query}</strong>"</>
                )}
              </span>
            )}
          </div>
        </div>

        <div className="products-section">
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner">🔄 Loading products...</div>
            </div>
          ) : products.length === 0 ? (
            <div className="no-products">
              <h3>No products found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <div key={product.id} className="product-card">
                  <div className="product-image">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} />
                    ) : (
                      <div className="no-image">📦</div>
                    )}
                  </div>
                  
                  <div className="product-info">
                    <div className="product-category">{product.category}</div>
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-description">
                      {product.description?.substring(0, 100)}...
                    </p>
                    <div className="product-price">₹{product.price}</div>
                    
                    <div className="product-actions">
                      <button 
                        className="add-to-cart-btn"
                        onClick={() => addToCart(product.id)}
                      >
                        🛒 Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button 
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 0}
              className="pagination-btn"
            >
              ← Previous
            </button>
            
            <div className="pagination-info">
              Page {pagination.currentPage + 1} of {pagination.totalPages}
            </div>
            
            <button 
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage >= pagination.totalPages - 1}
              className="pagination-btn"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default EnhancedProductList;