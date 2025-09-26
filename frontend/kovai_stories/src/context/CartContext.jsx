import { createContext, useContext, useState, useEffect, useCallback } from "react";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const apiUrl = "http://localhost:8089/";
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
      const cartIds = dbUser.cart || [];
      const products = await fetchProductDetails(cartIds, token);
      setCart(products);
      localStorage.setItem("cart", JSON.stringify(products));
    } catch (err) {
      // Only log non-authentication errors to avoid console spam
      if (!err.message.includes("fetch cart")) {
        console.error("Failed to fetch cart:", err);
      }
      setCart([]);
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
      return;
    }

    try {
      // Add product to cart the specified number of times for quantity
      const quantity = product.quantity || 1;
      
      for (let i = 0; i < quantity; i++) {
        const res = await fetch(`${apiUrl}api/users/${storedUser.id}/cart/add`, {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}` 
          },
          body: JSON.stringify({ productId: product.id }),
        });

        if (res.status === 403) {
          alert("Session expired. Please login again.");
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          localStorage.removeItem("cart");
          setUser(null);
          setCart([]);
          return;
        }

        if (!res.ok) {
          alert("Failed to add item to cart. Please try again.");
          return;
        }
      }

      // Refresh cart to show updated quantities
      await fetchCart();
    } catch (err) {
      console.error("Failed to add:", err);
      alert("Network error. Please check your connection.");
    }
  };

  const removeFromCart = async (productId) => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    if (!storedUser?.id || !token) return;

    try {
      const res = await fetch(`${apiUrl}api/users/${storedUser.id}/cart/remove`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ productId }),
      });

      if (res.status === 403) {
        alert("Session expired. Please login again.");
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("cart");
        setUser(null);
        setCart([]);
        return;
      }

      if (!res.ok) {
        alert("Failed to remove item from cart. Please try again.");
        return;
      }

      const newCart = cart.filter((p) => p.id !== productId);
      setCart(newCart);
      localStorage.setItem("cart", JSON.stringify(newCart));
    } catch (err) {
      console.error("Failed to remove:", err);
      alert("Network error. Please check your connection.");
    }
  };

  return (
    <CartContext.Provider value={{ user, setUser, cart, addToCart, removeFromCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};
