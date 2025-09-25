import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import "../styles/WhatsAppCart.css";
import Navbar from "./nav";

function WhatsAppCart() {
  const { cart } = useCart();
  const [selectedItems, setSelectedItems] = useState([]);

  const toggleSelect = (id) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const sendOrder = () => {
    if (selectedItems.length === 0) {
      alert("Please select at least one item!");
      return;
    }

    let message = "Hello, I want to place an order:\n";
    let total = 0;

    cart.forEach((item) => {
      if (selectedItems.includes(item.id)) {
        message += `\n${item.name} x 1 = ₹${item.price ?? 0}`;
        total += item.price ?? 0;
      }
    });

    message += `\n\nTotal: ₹${total}`;

    const phone = "+917598218489"; // Replace with your WhatsApp number
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  return (
    <>
      <Navbar />
      <div className="whatsapp-cart-container">
        <h2>🛒 Your Cart</h2>

        {cart.length === 0 ? (
          <p>Your cart is empty</p>
        ) : (
          cart.map((item) => {
            let imageSrc = "";
            if (item.imageUrl) {
              imageSrc = item.imageUrl;
            } else if (item.images?.front) {
              imageSrc = `data:${item.images.front.contentType};base64,${item.images.front.data.data}`;
            }

            return (
              <div className="cart-item" key={item.id}>
                <img
                  src={imageSrc || "https://via.placeholder.com/80"}
                  alt={item.name || "Product"}
                  className="cart-item-image"
                />
                <div className="cart-item-details">
                  <span className="cart-item-name">{item.name}</span>
                  <span className="cart-item-price">₹{item.price ?? "N/A"}</span>
                </div>
                <div className="cart-checkbox">
                  <input
                    type="checkbox"
                    className="cart-select"
                    checked={selectedItems.includes(item.id)}
                    onChange={() => toggleSelect(item.id)}
                  />
                </div>
              </div>
            );
          })
        )}

        {cart.length > 0 && (
          <button className="order-btn" onClick={sendOrder}>
            Order Selected on WhatsApp
          </button>
        )}
      </div>
    </>
  );
}


export default WhatsAppCart;