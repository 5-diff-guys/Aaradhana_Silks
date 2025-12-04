// ADD these imports to your existing ProductDetails component
import StarRating from '../../components/StarRating/StarRating';
import ReviewDisplay from '../../components/ReviewDisplay/ReviewDisplay';

// UPDATE your ProductDetails component to include reviews section
const ProductDetails = () => {
  // ... your existing code ...

  return (
    <div className="product-details">
      {/* Your existing product details code */}
      
      {/* Product Info Section */}
      <div className="product-info">
        <h1>{product.name}</h1>
        
        {/* ADD RATING DISPLAY */}
        <div className="product-rating">
          <StarRating rating={product.averageRating || 0} size="medium" />
          <span className="reviews-link">
            ({product.totalReviews || 0} reviews)
          </span>
        </div>
        
        <div className="product-price">₹{product.price}</div>
        
        {/* Your existing add to cart, size selection, etc. */}
      </div>
      
      {/* ADD REVIEWS SECTION */}
      <ReviewDisplay productId={product.id} />
    </div>
  );
};

export default ProductDetails;