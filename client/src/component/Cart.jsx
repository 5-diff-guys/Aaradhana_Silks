import React, { useEffect, useState } from "react";
import Navbar from "./nav";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom"; // ✅ Add this import
import "../styles/cart.css";
import API_BASE_URL from '../config/api';

const Cart = () => {
  const { cart, removeFromCart, fetchCart, updateQuantity, decreaseQuantity } = useCart();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]); // ✅ NEW: Track selected items
  const navigate = useNavigate();

  const handleQuantityChange = (productId, change, selectedSize, selectedColor) => {
    if (change === -1) {
      // Use the decreaseQuantity function for minus button
      decreaseQuantity(productId, selectedSize, selectedColor);
    } else {
      // Use updateQuantity for plus button
      const item = cart.find(p => p.id === productId && p.selectedSize === selectedSize && p.selectedColor === selectedColor);
      if (!item) return;

      const newQuantity = (item.quantity || 1) + change;
      updateQuantity(productId, newQuantity, selectedSize, selectedColor);
    }
  };

  const handleDirectQuantityChange = (productId, newQuantity, selectedSize, selectedColor) => {
    const quantity = parseInt(newQuantity);
    if (quantity < 1 || isNaN(quantity)) return;

    updateQuantity(productId, quantity, selectedSize, selectedColor);
  };

  // ✅ Add this function to handle checkout navigation
  const handleProceedToPay = (item) => {
    navigate('/Checkout', {
      state: {
        selectedItem: {
          ...item,
          imageUrl: Array.isArray(item.images) && item.images.length > 0
            ? item.images[0]
            : item.images?.front || "https://via.placeholder.com/300x300?text=No+Image"
        },
        fromCart: true
      }
    });
  };

  // ✅ NEW: Create unique key for each cart item
  const makeKey = (item) =>
    `${item.id}-${item.selectedSize ?? ""}-${item.selectedColor ?? ""}`;

  // ✅ NEW: Toggle item selection
  const toggleSelect = (key) => {
    setSelectedItems((prev) =>
      prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key]
    );
  };

  // ✅ NEW: Select/Deselect all items
  const toggleSelectAll = () => {
    if (selectedItems.length === cart.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(cart.map(item => makeKey(item)));
    }
  };

  // ✅ NEW: Send order via WhatsApp
  const sendWhatsAppOrder = async () => {
    if (selectedItems.length === 0) {
      alert("Please select at least one item to order!");
      return;
    }

    let message = "🛍️ *New Order Request*\n\n";
    let total = 0;
    const itemsToRemove = [];

    cart.forEach((item) => {
      const key = makeKey(item);
      if (selectedItems.includes(key)) {
        const quantity = item.quantity || 1;

        // Calculate price (with discount if applicable)
        const rawPrice = Number(item.price ?? 0);
        const displayPrice =
          item.isDiscountActive && item.discountedPrice && item.discountedPrice < item.price
            ? Number(item.discountedPrice)
            : rawPrice;

        total += displayPrice * quantity;

        // Get product image
        let imageSrc;
        if (Array.isArray(item.images) && item.images.length > 0) {
          imageSrc = item.images[0];
        } else if (item.images?.front) {
          imageSrc = item.images.front;
        } else {
          imageSrc = "No image available";
        }

        // Build detailed message
        message += `📦 *${item.name}*\n`;
        message += `   Brand: ${item.brand || "N/A"}\n`;
        if (item.selectedSize) message += `   Size: ${item.selectedSize}\n`;
        if (item.selectedColor) message += `   Color: ${item.selectedColor}\n`;
        message += `   Quantity: ${quantity}\n`;
        message += `   Price: ₹${displayPrice.toFixed(2)} × ${quantity} = ₹${(displayPrice * quantity).toFixed(2)}\n`;
        message += `   Image: ${imageSrc}\n\n`;

        // Track items to remove
        itemsToRemove.push({
          id: item.id,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor
        });
      }
    });

    message += `━━━━━━━━━━━━━━━━\n`;
    message += `💰 *Total Amount: ₹${total.toFixed(2)}*\n\n`;
    message += `Please confirm this order. Thank you! 🙏`;

    const phone = "+917358805222"; // Your WhatsApp number
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    // Open WhatsApp
    window.open(url, "_blank");

    // ✅ Remove ordered items from cart
    try {
      for (const item of itemsToRemove) {
        await removeFromCart(item.id, item.selectedSize, item.selectedColor);
      }
      // Clear selection
      setSelectedItems([]);
      alert(`✅ Order sent via WhatsApp! ${itemsToRemove.length} item(s) removed from cart.`);
    } catch (error) {
      console.error("Error removing items from cart:", error);
      alert("Order sent, but there was an error removing items from cart.");
    }
  };


  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);
      try {
        fetchCart().catch(() => { });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadCart();
  }, []); // Remove fetchCart dependency to prevent re-fetching on every update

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
          <>
            {/* ✅ NEW: Cart header with Select All and WhatsApp button */}
            <div className="cart-header-actions">
              <div className="select-all-container">
                <input
                  type="checkbox"
                  id="select-all"
                  className="cart-select"
                  checked={selectedItems.length === cart.length && cart.length > 0}
                  onChange={toggleSelectAll}
                  aria-label="Select all items"
                />
                <label htmlFor="select-all">
                  Select All ({selectedItems.length}/{cart.length})
                </label>
              </div>
              <button
                className="whatsapp-order-btn"
                onClick={sendWhatsAppOrder}
                disabled={selectedItems.length === 0}
              >
                📱 Order via WhatsApp ({selectedItems.length})
              </button>
            </div>

            <div className="cart-container">
              {cart.map((item) => {
                // compute raw and display (discounted) prices
                const rawPrice = Number(item.price ?? 0);
                const displayPrice =
                  item.isDiscountActive && item.discountedPrice && item.discountedPrice < item.price
                    ? Number(item.discountedPrice)
                    : rawPrice;

                const hasDiscount = displayPrice < rawPrice && rawPrice > 0;

                let imageSrc;
                if (Array.isArray(item.images) && item.images.length > 0) {
                  imageSrc = item.images[0]; // New format
                } else if (item.images?.front) {
                  imageSrc = item.images.front; // Old format
                } else {
                  imageSrc = "https://via.placeholder.com/300x300?text=No+Image";
                }
                const key = makeKey(item); // ✅ NEW: Get unique key
                return (
                  <div key={`${item.id}-${item.selectedSize}-${item.selectedColor}`} className="cart-card">
                    {/* ✅ NEW: Selection checkbox */}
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
                      className="cart-image"
                    />
                    <div className="cart-info">
                      <div className="cart-header">
                        <h3 className="cart-title">{item.name || "Unnamed Product"}</h3>
                        <div className="cart-details-row">
                          <div className="cart-details">
                            <span className="cart-brand">{item.brand || "Unknown Brand"}</span>
                            <span className="cart-separator">•</span>
                            <span className="cart-category">{item.category || "Misc"}</span>
                          </div>
                          {item.selectedSize && (
                            <div className="cart-size-info">
                              <span className="cart-size">Size: {item.selectedSize}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      {item.selectedColor && (
                        <div className="cart-color-row">
                          <span className="cart-color">Color: {item.selectedColor}</span>
                        </div>
                      )}
                      <div className="cart-pricing">
                        <div className="pricing-row">
                          {/* LEFT: show original (raw) unit price and qty (no discount applied here) */}
                          <span className="unit-price">
                            ₹{rawPrice.toFixed(2)} × {item.quantity || 1}
                          </span>

                          {/* RIGHT: show total using the displayPrice (discounted when applicable) */}
                          <span className="total-price">
                            ₹{((displayPrice || rawPrice) * (item.quantity || 1)).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="cart-actions">
                      <div className="quantity-controls">
                        <button
                          className="qty-btn minus"
                          onClick={() => handleQuantityChange(item.id, -1, item.selectedSize, item.selectedColor)}
                          disabled={(item.quantity || 1) <= 1}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          className="qty-input"
                          value={item.quantity || 1}
                          onChange={(e) => handleDirectQuantityChange(item.id, e.target.value, item.selectedSize, item.selectedColor)}
                          min="1"
                          max="99"
                        />
                        <button
                          className="qty-btn plus"
                          onClick={() => handleQuantityChange(item.id, 1, item.selectedSize, item.selectedColor)}
                        >
                          +
                        </button>
                      </div>
                      <div className="action-buttons">
                        <button
                          className="proceed-btn"
                          onClick={() => handleProceedToPay(item)}
                        >
                          Proceed to Pay
                        </button>
                        <button
                          className="remove-btn-small"
                          onClick={() => removeFromCart(item.id, item.selectedSize, item.selectedColor)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Cart;