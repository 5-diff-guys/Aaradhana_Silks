import React, { useState, useEffect } from 'react';
import '../styles/AdvancedFilters.css';

const AdvancedFilters = ({ onFiltersChange, initialFilters = {} }) => {
  const [filters, setFilters] = useState({
    category: initialFilters.category || '',
    priceRange: initialFilters.priceRange || { min: 0, max: 5000 },
    rating: initialFilters.rating || 0,
    availability: initialFilters.availability || 'all',
    sortBy: initialFilters.sortBy || 'relevance',
    brands: initialFilters.brands || [],
    size: initialFilters.size || [],
    color: initialFilters.color || []
  });

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    fetchFilterOptions();
  }, []);

  useEffect(() => {
    onFiltersChange(filters);
  }, [filters]);

  const fetchFilterOptions = async () => {
    try {
      const response = await fetch('http://localhost:8089/api/products/filter-options');
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
        setBrands(data.brands || []);
      }
    } catch (error) {
      console.error('Error fetching filter options:', error);
    }
  };

  const updateFilter = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      priceRange: { min: 0, max: 5000 },
      rating: 0,
      availability: 'all',
      sortBy: 'relevance',
      brands: [],
      size: [],
      color: []
    });
  };

  const handlePriceChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      priceRange: {
        ...prev.priceRange,
        [key]: parseInt(value) || 0
      }
    }));
  };

  return (
    <div className="advanced-filters">
      <div className="filters-header">
        <h3>🔍 Filters</h3>
        <div className="filter-actions">
          <button 
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="toggle-advanced"
          >
            {showAdvanced ? 'Less Filters' : 'More Filters'}
          </button>
          <button onClick={clearFilters} className="clear-filters">
            Clear All
          </button>
        </div>
      </div>

      <div className="filters-content">
        {/* Basic Filters */}
        <div className="filter-group">
          <label>Category</label>
          <select 
            value={filters.category} 
            onChange={(e) => updateFilter('category', e.target.value)}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Price Range: ₹{filters.priceRange.min} - ₹{filters.priceRange.max}</label>
          <div className="price-range">
            <input
              type="range"
              min="0"
              max="5000"
              value={filters.priceRange.min}
              onChange={(e) => handlePriceChange('min', e.target.value)}
              className="price-slider"
            />
            <input
              type="range"
              min="0"
              max="5000"
              value={filters.priceRange.max}
              onChange={(e) => handlePriceChange('max', e.target.value)}
              className="price-slider"
            />
          </div>
          <div className="price-inputs">
            <input
              type="number"
              value={filters.priceRange.min}
              onChange={(e) => handlePriceChange('min', e.target.value)}
              placeholder="Min"
              className="price-input"
            />
            <input
              type="number"
              value={filters.priceRange.max}
              onChange={(e) => handlePriceChange('max', e.target.value)}
              placeholder="Max"
              className="price-input"
            />
          </div>
        </div>

        <div className="filter-group">
          <label>Sort By</label>
          <select 
            value={filters.sortBy} 
            onChange={(e) => updateFilter('sortBy', e.target.value)}
            className="filter-select"
          >
            <option value="relevance">Relevance</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular</option>
          </select>
        </div>

        {/* Advanced Filters */}
        {showAdvanced && (
          <div className="advanced-filters-section">
            <div className="filter-group">
              <label>Minimum Rating</label>
              <div className="rating-filter">
                {[4, 3, 2, 1].map(rating => (
                  <button
                    key={rating}
                    onClick={() => updateFilter('rating', rating)}
                    className={`rating-btn ${filters.rating === rating ? 'active' : ''}`}
                  >
                    {rating}⭐ & above
                  </button>
                ))}
                <button
                  onClick={() => updateFilter('rating', 0)}
                  className={`rating-btn ${filters.rating === 0 ? 'active' : ''}`}
                >
                  All Ratings
                </button>
              </div>
            </div>

            <div className="filter-group">
              <label>Availability</label>
              <div className="availability-filter">
                <label className="checkbox-label">
                  <input
                    type="radio"
                    name="availability"
                    value="all"
                    checked={filters.availability === 'all'}
                    onChange={(e) => updateFilter('availability', e.target.value)}
                  />
                  All Products
                </label>
                <label className="checkbox-label">
                  <input
                    type="radio"
                    name="availability"
                    value="in-stock"
                    checked={filters.availability === 'in-stock'}
                    onChange={(e) => updateFilter('availability', e.target.value)}
                  />
                  In Stock Only
                </label>
                <label className="checkbox-label">
                  <input
                    type="radio"
                    name="availability"
                    value="sale"
                    checked={filters.availability === 'sale'}
                    onChange={(e) => updateFilter('availability', e.target.value)}
                  />
                  On Sale
                </label>
              </div>
            </div>

            {brands.length > 0 && (
              <div className="filter-group">
                <label>Brands</label>
                <div className="brands-filter">
                  {brands.slice(0, 5).map(brand => (
                    <label key={brand} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={filters.brands.includes(brand)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            updateFilter('brands', [...filters.brands, brand]);
                          } else {
                            updateFilter('brands', filters.brands.filter(b => b !== brand));
                          }
                        }}
                      />
                      {brand}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Active Filters Display */}
        <div className="active-filters">
          <h4>Active Filters:</h4>
          <div className="filter-tags">
            {filters.category && (
              <span className="filter-tag">
                Category: {filters.category}
                <button onClick={() => updateFilter('category', '')}>×</button>
              </span>
            )}
            {filters.rating > 0 && (
              <span className="filter-tag">
                {filters.rating}⭐ & above
                <button onClick={() => updateFilter('rating', 0)}>×</button>
              </span>
            )}
            {filters.brands.map(brand => (
              <span key={brand} className="filter-tag">
                {brand}
                <button onClick={() => updateFilter('brands', filters.brands.filter(b => b !== brand))}>×</button>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedFilters;