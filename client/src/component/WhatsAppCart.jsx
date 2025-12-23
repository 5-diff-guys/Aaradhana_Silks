import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import "../styles/WhatsAppCart.css";
import Navbar from "./nav";
import API_BASE_URL from "../config/api";

function WhatsAppCart() {
  // WhatsApp Cart with Product Selection - Updated Dec 16, 2025
  const { cart, removeFromCart, fetchCart } = useCart();
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch cart data when component mounts
  useEffect(() => {
    const loadCart = async () => {
      try {
        setLoading(true);
        if (fetchCart) {
          await fetchCart();
        }
      } catch (error) {
        console.error('Error fetching cart:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [fetchCart]);

  const makeKey = (item) =>
    `${item.id}-${item.selectedSize ?? ""}-${item.selectedColor ?? ""}`;

  const toggleSelect = (key) => {
    setSelectedItems((prev) =>
      prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key]
    );
  };

  const sendOrder = async () => {
    if (selectedItems.length === 0) {
      alert("Please select at least one item!");
      return;
    }

    let message = "NEW ORDER\n\n";
    let total = 0;
    const itemsToRemove = [];

    cart.forEach((item) => {
      const key = makeKey(item);
      if (selectedItems.includes(key)) {
        const quantity = item.quantity || 1;

        const rawPrice = Number(item.price ?? 0);
        const displayPrice =
          item.isDiscountActive && item.discountedPrice && item.discountedPrice < item.price
            ? Number(item.discountedPrice)
            : rawPrice;

        total += displayPrice * quantity;

        // Build message WITHOUT image URL
        message += `${item.name}\n`;
        message += `Brand: ${item.brand || "N/A"}\n`;
        if (item.selectedSize) message += `Size: ${item.selectedSize}\n`;
        if (item.selectedColor) message += `Color: ${item.selectedColor}\n`;
        message += `Qty: ${quantity} | Rs.${(displayPrice * quantity).toFixed(2)}\n\n`;

        itemsToRemove.push({
          id: item.id,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor
        });
      }
    });

    message += `------------------\n`;
    message += `Total: Rs.${total.toFixed(2)}\n\n`;
    message += `Please confirm this order. Thank you!`;

    // WhatsApp number WITHOUT the + sign
    const phone = "917358805222";
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    // Open WhatsApp
    window.open(url, "_blank");

    // Remove ordered items from cart
    try {
      for (const item of itemsToRemove) {
        await removeFromCart(item.id, item.selectedSize, item.selectedColor);
      }
      setSelectedItems([]);
      alert(`Order sent via WhatsApp! ${itemsToRemove.length} item(s) removed from cart.`);
    } catch (error) {
      alert("Order sent, but there was an error removing items from cart.");
    }
  };

  return (
    <>
      <Navbar />
      <div className="whatsapp-cart-container">
        <h2>Your Cart</h2>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p>Loading cart...</p>
          </div>
        ) : cart.length === 0 ? (
          <p>Your cart is empty</p>
        ) : (
          cart.map((item) => {
            const key = makeKey(item);

            let imageSrc = "";
            if (item.imageUrl) {
              imageSrc = item.imageUrl;
            } else if (Array.isArray(item.images) && item.images.length > 0) {
              imageSrc = item.images[0];
            } else if (item.images?.front) {
              imageSrc = item.images.front;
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
              <div className={`cart-item ${selectedItems.includes(key) ? 'selected' : ''}`} key={key}>
                <div className="cart-checkbox">
                  <input
                    type="checkbox"
                    className="cart-select"
                    checked={selectedItems.includes(key)}
                    onChange={() => toggleSelect(key)}
                    aria-label={`Select ${item.name}`}
                  />
                </div>
                <img
                  src={imageSrc}
                  alt={item.name || "Product"}
                  className="cart-item-image"
                />
                <div className="cart-item-details">
                  <span className="cart-item-name">{item.name}</span>
                  <span className="cart-item-brand">{item.brand || "Unknown Brand"}</span>
                  {item.selectedSize && (
                    <span className="cart-item-size">Size: {item.selectedSize}</span>
                  )}
                  {item.selectedColor && (
                    <span className="cart-item-color">Color: {item.selectedColor}</span>
                  )}
                  <div className="price-row">
                    <span className="cart-item-price">Rs.{displayPrice.toFixed(2)}</span>
                    {hasDiscount && (
                      <span className="cart-item-original">Rs.{rawPrice.toFixed(2)}</span>
                    )}
                    <span className="cart-qty">x {item.quantity || 1}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {cart.length > 0 && (
          <button className="order-btn" onClick={sendOrder}>
            Order on WhatsApp ({selectedItems.length})
          </button>
        )}
      </div>
    </>
  );
}

export default WhatsAppCart;