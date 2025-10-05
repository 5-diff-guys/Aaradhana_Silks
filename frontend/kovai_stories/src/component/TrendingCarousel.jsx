import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import StarRating from "../review_components/StarRating/StarRating";
import "../styles/TrendingCarousel.css";

const TrendingCarousel = ({ products }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const trackRef = useRef(null);
  const intervalRef = useRef(null);
  const navigate = useNavigate();

  // Filter trending products (you can modify this logic)
  const trendingProducts = products
    .filter(product => 
      product.category?.toLowerCase().includes('shirt') || 
      product.category?.toLowerCase().includes('tshirt') ||
      product.name?.toLowerCase().includes('shirt') ||
      product.name?.toLowerCase().includes('tee')
    )
    .slice(0, 6); // Show only 6 trending items

  const total = trendingProducts.length;

  const moveSlide = (direction) => {
    setCurrentIndex((prev) => (prev + direction + total) % total);
  };

  const getOffset = () => {
    if (!trackRef.current || total === 0) return 0;
    const itemWidth = trackRef.current.children[0].offsetWidth + 32;
    return trackRef.current.offsetWidth / 2 - itemWidth / 2 - currentIndex * itemWidth;
  };

  const startAutoSlide = () => {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(() => {
      moveSlide(1);
    }, 6000); // ✅ INCREASED from 4000ms to 6000ms (6 seconds)
  };

  const stopAutoSlide = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  useEffect(() => {
    if (total > 0) {
      startAutoSlide();
    }
    return () => stopAutoSlide();
  }, [total]);

  useEffect(() => {
    if (trackRef.current && total > 0) {
      trackRef.current.style.transform = `translateX(${getOffset()}px)`;
    }
  }, [currentIndex, total]);

  useEffect(() => {
    const handleResize = () => {
      if (trackRef.current && total > 0) {
        trackRef.current.style.transform = `translateX(${getOffset()}px)`;
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [currentIndex, total]);

  // Handle product image
  const getProductImage = (product) => {
    try {
      if (product.imageUrl) {
        return product.imageUrl;
      } else if (product.images?.front?.data) {
        let base64Data = product.images.front.data;
        if (typeof base64Data === 'object' && base64Data.data) {
          base64Data = base64Data.data;
        }
        return `data:${product.images.front.contentType};base64,${base64Data}`;
      } else if (product.images && Array.isArray(product.images) && product.images.length > 0) {
        return product.images[0];
      }
    } catch (error) {
      console.error('Error processing image:', error);
    }
    return "https://via.placeholder.com/300x300?text=No+Image";
  };

  if (total === 0) {
    return null; // Don't render if no trending products
  }

  return (
    <section className="trending-section">
      <h2 className="trending-title show">🔥 Trending T-Shirts</h2>

      <div
        className="trending-carousel"
        onMouseEnter={stopAutoSlide}
        onMouseLeave={startAutoSlide}
      >
        <button className="carousel-btn prev-btn" onClick={() => moveSlide(-1)}>
          <span className="arrow-icon">‹</span>
        </button>

        <div className="carousel-track" ref={trackRef}>
          {trendingProducts.map((product, index) => {
            const prevIndex = (currentIndex - 1 + total) % total;
            const nextIndex = (currentIndex + 1) % total;

            let className = "carousel-item";
            if (index === currentIndex) className += " active";
            else if (index === prevIndex) className += " prev";
            else if (index === nextIndex) className += " next";

            return (
              <div key={product.id || index} className={className}>
                <div className="trending-card">
                  <div className="trending-image-container">
                    <img 
                      src={getProductImage(product)} 
                      alt={product.name} 
                      className="trending-image" 
                    />
                    <div className="trending-overlay">
                      <button 
                        className="quick-view-btn"
                        onClick={() => navigate(`/product/${product.id}`)}
                      >
                        Quick View
                      </button>
                    </div>
                  </div>

                  <div className="trending-content">
                    <div className="trending-header">
                      <h3 onClick={() => navigate(`/product/${product.id}`)}>
                        {product.name}
                      </h3>
                      <span className="trending-brand">{product.brand}</span>
                    </div>

                    <div className="trending-rating">
                      <StarRating rating={product.averageRating || 0} size="small" />
                      <span className="rating-count">({product.totalReviews || 0})</span>
                    </div>

                    {product.category && (
                      <div className="trending-badge">
                        <span>🏷️</span> {product.category}
                      </div>
                    )}

                    <div className="trending-footer">
                      <div className="trending-price">₹{product.price}</div>
                      <div className="btn-group centered">
                        <button
                          onClick={() => navigate(`/product/${product.id}`)}
                          className="view-btn"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button className="carousel-btn next-btn" onClick={() => moveSlide(1)}>
          <span className="arrow-icon">›</span>
        </button>
      </div>

      {/* ✅ REMOVED: Indicators section completely removed */}
      
    </section>
  );
};

export default TrendingCarousel;