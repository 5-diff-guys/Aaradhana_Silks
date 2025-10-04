import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./nav";
import { useCart } from "../context/CartContext";
import "../styles/home.css";
import StarRating from "../review_components/StarRating/StarRating";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const apiUrl = "http://localhost:8089/";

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
        <div className="main-content">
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
                  <div className="product-image-container" onClick={() => navigate(`/product/${product.id}`)}>
                    <img src={imageSrc} alt={product.name} className="product-image" />
                    <div className="image-overlay">
                      <span>View Details</span>
                    </div>
                  </div>
                  <div className="product-info">
                    <h3 onClick={() => navigate(`/product/${product.id}`)} className="product-title-clickable">{product.name}</h3>
                    <p className="product-brand">{product.brand}</p>
                    <p className="product-category">Category: {product.category}</p>
                    
                    {/* ADD RATING HERE */}
                    <div className="product-rating">
                      <StarRating rating={product.averageRating || 0} size="small" />
                      <span className="reviews-count">
                        ({product.totalReviews || 0})
                      </span>
                    </div>
                    
                    <div className="product-price-section">
                      <span className="product-price">₹{product.price}</span>
                      <button className="view-details-btn" onClick={() => navigate(`/product/${product.id}`)}>
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;
