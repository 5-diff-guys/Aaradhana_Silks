import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import "../styles/WhatsAppCart.css";
import Navbar from "./nav";

function WhatsAppCart() {
  const { cart } = useCart();
  const [selectedItems, setSelectedItems] = useState([]);

  const makeKey = (item) =>
    `${item.id}-${item.selectedSize ?? ""}-${item.selectedColor ?? ""}`;

  const toggleSelect = (key) => {
    setSelectedItems((prev) =>
      prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key]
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
      const key = makeKey(item);
      if (selectedItems.includes(key)) {
        const quantity = item.quantity || 1;

        // Use same discount logic as Cart.jsx
        const rawPrice = Number(item.price ?? 0);
        const displayPrice =
          item.isDiscountActive && item.discountedPrice && item.discountedPrice < item.price
            ? Number(item.discountedPrice)
            : rawPrice;

        total += displayPrice * quantity;
        message += `\n${item.name} x ${quantity} = ₹${(displayPrice * quantity).toFixed(2)}`;
      }
    });

    message += `\n\nTotal: ₹${total.toFixed(2)}`;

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
            const key = makeKey(item);

            let imageSrc = "";
            if (item.imageUrl) {
              imageSrc = item.imageUrl;
            } else if (item.images?.front) {
              imageSrc = `data:${item.images.front.contentType};base64,${item.images.front.data.data}`;
            } else {
              imageSrc = "https://via.placeholder.com/120";
            }

            const rawPrice = Number(item.price ?? 0);
            const displayPrice =
              item.isDiscountActive && item.discountedPrice && item.discountedPrice < item.price
                ? Number(item.discountedPrice)
                : rawPrice;

            const hasDiscount = displayPrice < rawPrice && rawPrice > 0;

            return (
              <div className="cart-item" key={key}>
                <img
                  src={imageSrc}
                  alt={item.name || "Product"}
                  className="cart-item-image"
                />
                <div className="cart-item-details">
                  <span className="cart-item-name">{item.name}</span>
                  <div className="price-row">
                    <span className="cart-item-price">₹{displayPrice.toFixed(2)}</span>
                    {hasDiscount && (
                      <span className="cart-item-original">₹{rawPrice.toFixed(2)}</span>
                    )}
                    <span className="cart-qty">× {item.quantity || 1}</span>
                  </div>
                </div>
                <div className="cart-checkbox">
                  <input
                    type="checkbox"
                    className="cart-select"
                    checked={selectedItems.includes(key)}
                    onChange={() => toggleSelect(key)}
                    aria-label={`Select ${item.name}`}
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