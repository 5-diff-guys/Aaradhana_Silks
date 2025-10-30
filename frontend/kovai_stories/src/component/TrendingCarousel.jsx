import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import StarRating from "../review_components/StarRating/StarRating";
import "../styles/TrendingCarousel.css";

const TrendingCarousel = ({ products }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const trackRef = useRef(null);
  const intervalRef = useRef(null);
  const navigate = useNavigate();

  // Filter trending products
  const trendingProducts = products
    .filter(product => 
      product.category?.toLowerCase().includes('shirt') || 
      product.category?.toLowerCase().includes('tshirt') ||
      product.name?.toLowerCase().includes('shirt') ||
      product.name?.toLowerCase().includes('tee')
    )
    .slice(0, 6);

  // ✅ CREATE INFINITE LOOP: Clone first and last items
  const infiniteProducts = [
    trendingProducts[trendingProducts.length - 1], // Clone last item at start
    ...trendingProducts,
    trendingProducts[0] // Clone first item at end
  ];

  const total = trendingProducts.length;

  const moveSlide = (direction) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev + direction);
  };

  const getOffset = () => {
    if (!trackRef.current || total === 0) return 0;
    const itemWidth = trackRef.current.children[0].offsetWidth + 30;
    const offset = trackRef.current.offsetWidth / 2 - itemWidth / 2 - (currentIndex + 1) * itemWidth;
    return offset;
  };

  const startAutoSlide = () => {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(() => {
      moveSlide(1);
    }, 6000);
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

  // ✅ HANDLE INFINITE LOOP LOGIC
  useEffect(() => {
    if (!trackRef.current || total === 0) return;

    const handleTransitionEnd = () => {
      setIsTransitioning(false);
      
      // Jump to real first/last item without animation
      if (currentIndex === total) {
        trackRef.current.style.transition = 'none';
        setCurrentIndex(0);
      } else if (currentIndex === -1) {
        trackRef.current.style.transition = 'none';
        setCurrentIndex(total - 1);
      }
    };

    const track = trackRef.current;
    track.addEventListener('transitionend', handleTransitionEnd);

    return () => {
      track.removeEventListener('transitionend', handleTransitionEnd);
    };
  }, [currentIndex, total]);

  // ✅ UPDATE POSITION
  useEffect(() => {
    if (trackRef.current && total > 0) {
      if (!isTransitioning && (currentIndex === 0 || currentIndex === total - 1)) {
        // Reset transition for instant jump
        setTimeout(() => {
          if (trackRef.current) {
            trackRef.current.style.transition = 'transform 0.5s ease';
          }
        }, 50);
      }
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

  if (!products || products.length === 0) {
    return <div>Loading...</div>; // Or show a spinner
  }

  if (total === 0) {
    return null;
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
          {infiniteProducts.map((product, index) => {
            // Calculate which items should be visible
            const adjustedCurrent = currentIndex + 1; // Offset by 1 because of cloned item
            const prevIndex = adjustedCurrent - 1;
            const nextIndex = adjustedCurrent + 1;

            let className = "carousel-item";
            if (index === adjustedCurrent) className += " active";
            else if (index === prevIndex) className += " prev";
            else if (index === nextIndex) className += " next";

            return (
              <div key={`${product.id}-${index}`} className={className}>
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
    </section>
  );
};

export default TrendingCarousel;