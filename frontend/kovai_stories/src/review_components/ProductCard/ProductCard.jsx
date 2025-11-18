// ADD this import to your existing ProductCard component
import StarRating from '../StarRating/StarRating';

// UPDATE your ProductCard component
const ProductCard = ({ product }) => {
  return (
    <div className="product-card">
      <div className="product-image">
        <img src={product.imageUrl || "https://via.placeholder.com/120"} alt={product.name} />
      </div>
      
      <div className="product-details">
        <h3 className="product-name">{product.name}</h3>
        
        {/* ADD RATING DISPLAY */}
        <div className="product-rating">
          <StarRating rating={product.averageRating || 0} size="small" />
          <span className="reviews-count">
            ({product.totalReviews || 0})
          </span>
        </div>
        
        <div className="product-price">₹{product.price}</div>
        
        {/* Your existing add to cart button */}
      </div>
    </div>
  );
};

export default ProductCard;