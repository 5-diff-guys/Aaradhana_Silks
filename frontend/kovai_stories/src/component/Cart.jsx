import React from "react";
import Navbar from "./nav";
import { useCart } from "../context/CartContext";
import "../styles/cart.css";

const Cart = () => {
  const { cart, removeFromCart } = useCart();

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
                const productId = item._id || item.id;

                let imageSrc = "";
                if (item.imageUrl) {
                    imageSrc = item.imageUrl;
                } else if (item.images && item.images.front) {
                    imageSrc = `data:${item.images.front.contentType};base64,${item.images.front.data.data}`;
                }

                return (
                    <div key={productId} className="cart-card">
                    <img
                        src={imageSrc || "https://via.placeholder.com/120"}
                        alt={item.name || "Product"}
                        className="cart-image"
                    />
                    <div className="cart-info">
                        <h3>{item.name || "Unnamed Product"}</h3>
                        <p className="cart-brand">{item.brand || "Unknown Brand"}</p>
                        <p className="cart-category">
                        Category: {item.category || "Misc"}
                        </p>
                        <span className="cart-price">
                        ₹{item.price !== undefined ? item.price : "N/A"}
                        </span>
                    </div>
                    <button
                        className="remove-btn"
                        onClick={() => removeFromCart(productId)}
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
