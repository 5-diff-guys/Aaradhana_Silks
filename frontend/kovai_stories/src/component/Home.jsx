import React, { useState, useEffect } from "react";
import Navbar from "./nav";
import { useCart } from "../context/CartContext";
import "../styles/home.css";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  // ✅ unified API base
  const apiUrl = "http://localhost:8081/";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(apiUrl + "api/products");
        if (!response.ok) {
          throw new Error(`Connection failed! Status: ${response.status}`);
        }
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

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loader-container">
          <div className="loader"></div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="error-container">
          <h2>Failed to Load Products</h2>
          <p>{error}</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="home">
        <div className="main-content">
          <div className="product-grid">
            {products.map((product) => {
              let imageSrc = "";

              if (product.imageUrl) {
                imageSrc = product.imageUrl;
              } else if (product.images && product.images.front) {
                imageSrc = `data:${product.images.front.contentType};base64,${product.images.front.data.data}`;
              }

              return (
                <div key={product.id} className="product-card">
                  <img
                    src={imageSrc || "https://via.placeholder.com/200"}
                    alt={product.name}
                    className="product-image"
                  />
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p>{product.brand}</p>
                    <p>Category: {product.category}</p>
                    <div className="product-footer">
                      <span>₹{product.price}</span>
                      <button
                        className="add-to-cart-btn"
                        onClick={() => addToCart(product)}
                      >
                        Add to Cart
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
