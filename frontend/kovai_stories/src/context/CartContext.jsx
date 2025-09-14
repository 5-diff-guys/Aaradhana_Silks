import { createContext, useContext, useState, useEffect, useCallback } from "react";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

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
      return;
    }

    try {
      await fetch(`${apiUrl}api/users/${storedUser.id}/cart/add`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ productId: product.id }),
      });

      const newCart = [...cart, product];
      setCart(newCart);
      localStorage.setItem("cart", JSON.stringify(newCart));
    } catch (err) {
      console.error("Failed to add:", err);
    }
  };

  const removeFromCart = async (productId) => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    if (!storedUser?.id || !token) return;

    try {
      await fetch(`${apiUrl}api/users/${storedUser.id}/cart/remove`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ productId }),
      });

      const newCart = cart.filter((p) => p.id !== productId);
      setCart(newCart);
      localStorage.setItem("cart", JSON.stringify(newCart));
    } catch (err) {
      console.error("Failed to remove:", err);
    }
  };

  return (
    <CartContext.Provider value={{ user, setUser, cart, addToCart, removeFromCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};
