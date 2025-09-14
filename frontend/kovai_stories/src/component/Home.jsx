import React, { useState, useEffect } from "react";
import Navbar from "./nav";
import { useCart } from "../context/CartContext";
import "../styles/home.css";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  const apiUrl = "https://kovai-stories.onrender.com/";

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
              let imageSrc = product.imageUrl || (product.images?.front
                ? `data:${product.images.front.contentType};base64,${product.images.front.data.data}`
                : "https://via.placeholder.com/200");

              return (
                <div key={product.id} className="product-card">
                  <img src={imageSrc} alt={product.name} className="product-image" />
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p>{product.brand}</p>
                    <p>Category: {product.category}</p>
                    <div className="product-footer">
                      <span>₹{product.price}</span>
                      <button className="add-to-cart-btn" onClick={() => addToCart(product)}>Add to Cart</button>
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
