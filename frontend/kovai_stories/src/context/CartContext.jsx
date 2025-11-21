import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { isTokenExpired, logTokenInfo, isTokenExpiringSoon } from "../utils/tokenUtils";
import API_BASE_URL from '../config/api';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

// Token refresh function
const refreshToken = async (API_BASE_URL) => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/users/refresh-token`, {
      method: "POST",
      headers: { 
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (res.ok) {
      const { user, token: newToken } = await res.json();
      localStorage.setItem("token", newToken);
      localStorage.setItem("user", JSON.stringify(user));
      console.log("Token refreshed successfully");
      return newToken;
    } else {
      console.log("Token refresh failed");
      return null;
    }
  } catch (error) {
    console.error("Token refresh error:", error);
    return null;
  }
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);

  const fetchProductDetails = async (ids, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/products/byIds`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`  
        },
        body: JSON.stringify(ids),
      });
      if (!res.ok) throw new Error("Failed to fetch product details");
      return await res.json();
    } catch (err) {
      console.error("Error fetching product details:", err);
      return [];
    }
  };


  const fetchCart = useCallback(async () => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    
    console.log('Fetching cart - User:', storedUser?.id, 'Token exists:', !!token);
    
    if (!storedUser?.id || !token) {
      setCart([]);
      return;
    }

    // Check if token is expired and try to refresh
    if (isTokenExpired(token)) {
      console.log('Token is expired, attempting refresh...');
      const newToken = await refreshToken(API_BASE_URL);
      
      if (!newToken) {
        console.log('Token refresh failed, clearing session');
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("cart");
        localStorage.removeItem("cartExtras");
        setUser(null);
        setCart([]);
        return;
      }
      
      // Update token for this request
      token = newToken;
    }
    
    logTokenInfo(token);

    try {
      const res = await fetch(`${API_BASE_URL}/api/users/${storedUser.id}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (res.status === 403) {
        // Authentication issue - likely token expired or invalid
        // Clear user data and redirect to login
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("cart");
        setUser(null);
        setCart([]);
        return;
      }
      
      if (!res.ok) throw new Error("Failed to fetch cart");

      const dbUser = await res.json();
      const cartItems = dbUser.cart || [];
      
      console.log('Raw cart from backend:', cartItems); // Debug log
      
      let finalCart = [];
      
      // Check if backend is using new enhanced format (objects) or old format (strings)
      if (cartItems.length > 0 && typeof cartItems[0] === 'object') {
        // New enhanced format: array of CartItem objects with quantity/size/color
        console.log('Using enhanced cart format');
        
        // Get unique product IDs from cart items
        const uniqueProductIds = [...new Set(cartItems.map(item => item.productId))];
        const products = await fetchProductDetails(uniqueProductIds, token);
        
        // Create final cart by matching products with cart items
        finalCart = cartItems.map(cartItem => {
          const product = products.find(p => p.id === cartItem.productId);
          if (!product) return null; // Product not found
          
          return {
            ...product,
            quantity: cartItem.quantity || 1,
            selectedSize: cartItem.selectedSize || '',
            selectedColor: cartItem.selectedColor || ''
          };
        }).filter(item => item !== null); // Remove null items
        
        console.log('Final cart with enhanced format:', finalCart);
        
      } else {
        // Legacy format: array of product IDs (duplicates for quantity)
        console.log('Using legacy cart format, migrating to enhanced format');
        
        // Count occurrences of each product ID to determine quantity
        const productQuantities = {};
        cartItems.forEach(id => {
          productQuantities[id] = (productQuantities[id] || 0) + 1;
        });
        
        console.log('Product quantities:', productQuantities);
        
        // Get unique product IDs and fetch their details
        const uniqueProductIds = [...new Set(cartItems)];
        const products = await fetchProductDetails(uniqueProductIds, token);
        
        // Get stored size/color info from localStorage (legacy support)
        const cartExtras = JSON.parse(localStorage.getItem("cartExtras") || "{}");
        
        // Create cart with quantities and size/color info
        finalCart = products.map(product => {
          const productKey = `${storedUser.id}_${product.id}`;
          const extras = cartExtras[productKey] || {};
          
          return {
            ...product,
            quantity: productQuantities[product.id] || 1,
            selectedSize: extras.selectedSize || '',
            selectedColor: extras.selectedColor || ''
          };
        });
        
        console.log('Final cart with legacy format:', finalCart);
      }
      
      // Set the final cart state and localStorage
      setCart(finalCart);
      localStorage.setItem("cart", JSON.stringify(finalCart));
    } catch (err) {
      // Only log non-authentication errors to avoid console spam
      if (!err.message.includes("fetch cart")) {
        console.error("Failed to fetch cart:", err);
      }
      setCart([]);
    }
  }, []);

  useEffect(() => {
  fetchCart().catch((err) => console.log("Cart fetch skipped:", err));
}, []);


  // Automatic token refresh when token is about to expire
  useEffect(() => {
    const checkAndRefreshToken = async () => {
      const token = localStorage.getItem("token");
      if (token && isTokenExpiringSoon(token) && !isTokenExpired(token)) {
        console.log('Token expiring soon, refreshing proactively...');
        await refreshToken(API_BASE_URL);
      }
    };

    // Check every 30 minutes
    const interval = setInterval(checkAndRefreshToken, 30 * 60 * 1000);
    
    // Also check immediately
    checkAndRefreshToken();

    return () => clearInterval(interval);
  }, [API_BASE_URL]);

  const addToCart = async (product) => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    let token = localStorage.getItem("token");
    if (!storedUser?.id || !token) {
      alert("Please login first!");
      return false; // Return false to indicate failure
    }

    // Check if token is expired and refresh if needed
    if (isTokenExpired(token)) {
      console.log('Token expired during add to cart, refreshing...');
      const newToken = await refreshToken(API_BASE_URL);
      
      if (!newToken) {
        alert("Session expired. Please login again.");
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("cart");
        localStorage.removeItem("cartExtras");
        setUser(null);
        setCart([]);
        return false; // Return false to indicate failure
      }
      
      token = newToken;
    }

    try {
      const quantity = product.quantity || 1;
      console.log(`Adding ${quantity} items to cart for product:`, product.id);
      console.log('Product details:', { 
        id: product.id, 
        quantity: product.quantity, 
        selectedSize: product.selectedSize, 
        selectedColor: product.selectedColor 
      });

      // Use enhanced backend endpoint with quantity/size/color support
      const res = await fetch(`${API_BASE_URL}/api/users/${storedUser.id}/cart/add`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          productId: product.id,
          quantity: quantity,
          selectedSize: product.selectedSize || null,
          selectedColor: product.selectedColor || null
        }),
      });

      if (res.status === 403) {
        console.log('Got 403 error, attempting token refresh...');
        const newToken = await refreshToken(API_BASE_URL);
        
        if (newToken) {
          // Retry the request with new token
          const retryRes = await fetch(`${API_BASE_URL}/api/users/${storedUser.id}/cart/add`, {
            method: "POST",
            headers: { 
              "Content-Type": "application/json",
              Authorization: `Bearer ${newToken}` 
            },
            body: JSON.stringify({ 
              productId: product.id,
              quantity: quantity,
              selectedSize: product.selectedSize || null,
              selectedColor: product.selectedColor || null
            }),
          });
          
          if (!retryRes.ok) {
            alert("Failed to add item to cart. Please try again.");
            return false; // Return false to indicate failure
          }
          token = newToken;
        } else {
          alert("Session expired. Please login again.");
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          localStorage.removeItem("cart");
          localStorage.removeItem("cartExtras");
          setUser(null);
          setCart([]);
          return false; // Return false to indicate failure
        }
      } else if (!res.ok) {
        alert("Failed to add item to cart. Please try again.");
        return false; // Return false to indicate failure
      }

      console.log(`Successfully added ${quantity} items to cart`);
      
      if (!token || isTokenExpired(token)) {
      console.log("Skipping cart fetch — no valid token.");
      setCart([]);
      return;
    }

      // Refresh cart to show updated quantities
      fetchCart().catch(() => {});
      alert(`${product.name} (${quantity}) added to cart!`);
      return true; // Return true to indicate success
    } catch (err) {
      console.error("Failed to add:", err);
      alert("Network error. Please check your connection.");
      return false; // Return false to indicate failure
    }
  };

  const removeFromCart = async (productId, selectedSize = null, selectedColor = null) => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    let token = localStorage.getItem("token");
    if (!storedUser?.id || !token) return;

    // Check if token is expired and refresh if needed
    if (isTokenExpired(token)) {
      console.log('Token expired during remove from cart, refreshing...');
      const newToken = await refreshToken(API_BASE_URL);
      
      if (!newToken) {
        alert("Session expired. Please login again.");
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("cart");
        localStorage.removeItem("cartExtras");
        setUser(null);
        setCart([]);
        return;
      }
      
      token = newToken;
    }

    try {
      console.log('Removing item from cart:', {
        productId,
        selectedSize: selectedSize,
        selectedColor: selectedColor
      });
      
      const res = await fetch(`${API_BASE_URL}/api/users/${storedUser.id}/cart/remove-complete`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          productId,
          selectedSize: selectedSize,
          selectedColor: selectedColor
        }),
      });

      if (res.status === 403) {
        console.log('Got 403 error, attempting token refresh...');
        const newToken = await refreshToken(API_BASE_URL);
        
        if (newToken) {
          // Retry the request with new token
          const retryRes = await fetch(`${API_BASE_URL}/api/users/${storedUser.id}/cart/remove-complete`, {
            method: "POST",
            headers: { 
              "Content-Type": "application/json",
              Authorization: `Bearer ${newToken}` 
            },
            body: JSON.stringify({ 
              productId,
              selectedSize: selectedSize,
              selectedColor: selectedColor
            }),
          });
          
          if (!retryRes.ok) {
            alert("Failed to remove item from cart. Please try again.");
            return;
          }
          token = newToken;
        } else {
          alert("Session expired. Please login again.");
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          localStorage.removeItem("cart");
          localStorage.removeItem("cartExtras");
          setUser(null);
          setCart([]);
          return;
        }
      } else if (!res.ok) {
        const errorText = await res.text();
        console.error('Remove cart item failed:', res.status, errorText);
        alert("Failed to remove item from cart. Please try again.");
        return;
      }

      console.log("Successfully removed item from cart");
      
      // Refresh cart to show updated quantities
      await fetchCart();
    } catch (err) {
      console.error("Failed to remove:", err);
      alert("Network error. Please check your connection.");
    }
  };

  const updateQuantity = async (productId, newQuantity, selectedSize = null, selectedColor = null) => {
    if (newQuantity < 1) return;
    
    console.log(`Updating quantity for product ${productId} to ${newQuantity}`);
    
    const storedUser = JSON.parse(localStorage.getItem("user"));
    let token = localStorage.getItem("token");
    if (!storedUser?.id || !token) return;

    // Check if token is expired and refresh if needed
    if (isTokenExpired(token)) {
      console.log('Token expired during quantity update, refreshing...');
      const newToken = await refreshToken(API_BASE_URL);
      
      if (!newToken) {
        alert("Session expired. Please login again.");
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("cart");
        localStorage.removeItem("cartExtras");
        setUser(null);
        setCart([]);
        return;
      }
      
      token = newToken;
    }

    try {
      // Use the new backend update endpoint
      const res = await fetch(`${API_BASE_URL}/api/users/${storedUser.id}/cart/update`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          productId,
          quantity: newQuantity,
          selectedSize: selectedSize,
          selectedColor: selectedColor
        }),
      });

      if (res.status === 403) {
        console.log('Got 403 error, attempting token refresh...');
        const newToken = await refreshToken(API_BASE_URL);

        if (newToken) {
          // Retry the request with new token
          const retryRes = await fetch(`${API_BASE_URL}/api/users/${storedUser.id}/cart/update`, {
            method: "POST",
            headers: { 
              "Content-Type": "application/json",
              Authorization: `Bearer ${newToken}` 
            },
            body: JSON.stringify({ 
              productId,
              quantity: newQuantity,
              selectedSize: selectedSize,
              selectedColor: selectedColor
            }),
          });
          
          if (!retryRes.ok) {
            console.error("Failed to update quantity after token refresh");
            alert("Failed to update quantity. Please try again.");
            return;
          }
          token = newToken;
        } else {
          alert("Session expired. Please login again.");
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          localStorage.removeItem("cart");
          localStorage.removeItem("cartExtras");
          setUser(null);
          setCart([]);
          return;
        }
      } else if (!res.ok) {
        console.error("Failed to update quantity");
        alert("Failed to update quantity. Please try again.");
        return;
      }

      console.log(`Successfully updated quantity to ${newQuantity}`);
      
      // Refresh cart to show updated quantities
      await fetchCart();
    } catch (err) {
      console.error("Failed to update quantity:", err);
      alert("Network error. Please check your connection.");
    }
  };

  // Add a new function specifically for decreasing quantity by 1
  const decreaseQuantity = async (productId, selectedSize = null, selectedColor = null) => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    let token = localStorage.getItem("token");
    if (!storedUser?.id || !token) return;

    // Check if token is expired and refresh if needed
    if (isTokenExpired(token)) {
      console.log('Token expired during quantity decrease, refreshing...');
      const newToken = await refreshToken(API_BASE_URL);
      
      if (!newToken) {
        alert("Session expired. Please login again.");
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("cart");
        localStorage.removeItem("cartExtras");
        setUser(null);
        setCart([]);
        return;
      }
      
      token = newToken;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/users/${storedUser.id}/cart/decrease`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          productId,
          selectedSize: selectedSize,
          selectedColor: selectedColor
        }),
      });

      if (res.status === 403) {
        console.log('Got 403 error, attempting token refresh...');
        const newToken = await refreshToken(API_BASE_URL);
        if (newToken) {
          // Retry the request with new token
          const retryRes = await fetch(`${API_BASE_URL}/api/users/${storedUser.id}/cart/decrease`, {
            method: "POST",
            headers: { 
              "Content-Type": "application/json",
              Authorization: `Bearer ${newToken}` 
            },
            body: JSON.stringify({ 
              productId,
              selectedSize: selectedSize,
              selectedColor: selectedColor
            }),
          });
          
          if (!retryRes.ok) {
            alert("Failed to decrease quantity. Please try again.");
            return;
          }
          token = newToken;
        } else {
          alert("Session expired. Please login again.");
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          localStorage.removeItem("cart");
          localStorage.removeItem("cartExtras");
          setUser(null);
          setCart([]);
          return;
        }
      } else if (!res.ok) {
        alert("Failed to decrease quantity. Please try again.");
        return;
      }

      console.log("Successfully decreased quantity");
      
      // Refresh cart to show updated quantities
      await fetchCart();
    } catch (err) {
      console.error("Failed to decrease quantity:", err);
      alert("Network error. Please check your connection.");
    }
  };



  return (
    <CartContext.Provider value={{ user, setUser, cart, addToCart, removeFromCart, fetchCart, updateQuantity, decreaseQuantity }}>
      {children}
    </CartContext.Provider>
  );
};
