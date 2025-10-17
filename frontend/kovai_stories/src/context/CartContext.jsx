import { createContext, useContext, useState, useEffect, useCallback } from "react";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

// Token refresh function
const refreshToken = async (apiUrl) => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const res = await fetch(`${apiUrl}api/users/refresh-token`, {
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
  const apiUrl = "https://kovai-stories.onrender.com/";
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);

  const fetchProductDetails = async (ids, token) => {
    try {
      const res = await fetch(`${apiUrl}api/products/byIds`, {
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
    if (!storedUser?.id || !token) {
      setCart([]);
      return;
    }

    try {
      const res = await fetch(`${apiUrl}api/users/${storedUser.id}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch cart");

      const dbUser = await res.json();
      const cartIds = dbUser.cart || [];
      const products = await fetchProductDetails(cartIds, token);
      setCart(products);
      localStorage.setItem("cart", JSON.stringify(products));
    } catch (err) {
      console.error("Failed to fetch cart:", err);
    }
  }, []);

  useEffect(() => {
    fetchCart(); 
  }, [fetchCart]);

  const addToCart = async (product) => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    if (!storedUser?.id || !token) {
      alert("Please login first!");
      return false; // Return false to indicate failure
    }

    // Check if token is expired and refresh if needed
    if (isTokenExpired(token)) {
      console.log('Token expired during add to cart, refreshing...');
      const newToken = await refreshToken(apiUrl);
      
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
      const res = await fetch(`${apiUrl}api/users/${storedUser.id}/cart/add`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ productId: product.id }),
      });

      if (res.status === 403) {
        console.log('Got 403 error, attempting token refresh...');
        const newToken = await refreshToken(apiUrl);
        
        if (newToken) {
          // Retry the request with new token
          const retryRes = await fetch(`${apiUrl}api/users/${storedUser.id}/cart/add`, {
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
      
      // Refresh cart to show updated quantities
      await fetchCart();
      alert(`${product.name} (${quantity}) added to cart!`);
      return true; // Return true to indicate success
    } catch (err) {
      console.error("Failed to add:", err);
      alert("Network error. Please check your connection.");
      return false; // Return false to indicate failure
    }
  };

  const removeFromCart = async (productId) => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    if (!storedUser?.id || !token) return;

    try {
      console.log('Removing item from cart:', {
        productId,
        selectedSize: selectedSize,
        selectedColor: selectedColor
      });
      
      const res = await fetch(`${apiUrl}api/users/${storedUser.id}/cart/remove-complete`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ productId }),
      });

      if (res.status === 403) {
        console.log('Got 403 error, attempting token refresh...');
        const newToken = await refreshToken(apiUrl);
        
        if (newToken) {
          // Retry the request with new token
          const retryRes = await fetch(`${apiUrl}api/users/${storedUser.id}/cart/remove-complete`, {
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
      const newToken = await refreshToken(apiUrl);
      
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
      const res = await fetch(`${apiUrl}api/users/${storedUser.id}/cart/update`, {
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
        const newToken = await refreshToken(apiUrl);
        
        if (newToken) {
          // Retry the request with new token
          const retryRes = await fetch(`${apiUrl}api/users/${storedUser.id}/cart/update`, {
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
      const newToken = await refreshToken(apiUrl);
      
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
      const res = await fetch(`${apiUrl}api/users/${storedUser.id}/cart/decrease`, {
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
        const newToken = await refreshToken(apiUrl);
        
        if (newToken) {
          // Retry the request with new token
          const retryRes = await fetch(`${apiUrl}api/users/${storedUser.id}/cart/decrease`, {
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
    <CartContext.Provider value={{ user, setUser, cart, addToCart, removeFromCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};
