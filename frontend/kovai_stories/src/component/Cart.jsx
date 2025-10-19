import React, { useEffect, useState } from "react";
import Navbar from "./nav";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom"; // ✅ Add this import
import "../styles/cart.css";

const Cart = () => {
  const { cart, removeFromCart, fetchCart } = useCart();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);
      try {
        await fetchCart();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadCart();
  }, [fetchCart]);

  if (loading)
    return (
      <div className="loader-container">
        <div className="loader"></div>
      </div>
    );

  if (error)
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
      </div>
    );

  return (
    <>
      <Navbar />
      <div className="cart-page">
        <h2 className="cart-title">Your Cart</h2>
        {cart.length === 0 ? (
          <div className="empty-cart">
            <p>Your cart is empty 🛒</p>
          </div>
        ) : (
          <div className="cart-container">
            {cart.map((item) => {
              let imageSrc =
                item.imageUrl ||
                (item.images?.front
                  ? `data:${item.images.front.contentType};base64,${item.images.front.data.data}`
                  : "https://via.placeholder.com/120");

              return (
                <div key={item.id} className="cart-card">
                  <img
                    src={imageSrc}
                    alt={item.name || "Product"}
                    className="cart-image"
                  />
                  <div className="cart-info">
                    <h3>{item.name || "Unnamed Product"}</h3>
                    <p className="cart-brand">{item.brand || "Unknown Brand"}</p>
                    <p className="cart-category">
                      Category: {item.category || "Misc"}
                    </p>
                    <span className="cart-price">₹{item.price ?? "N/A"}</span>
                  </div>
                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default Cart;