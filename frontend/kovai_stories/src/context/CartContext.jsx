import { createContext, useContext, useState, useEffect } from "react";
import { auth } from "../firebase";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {

    const apiUrl = "https://kovai-stories.onrender.com";
  const [cart, setCart] = useState([]);

  // Fetch product details by ID
// Fetch product details by ID
    const fetchProductDetails = async (ids) => {
    try {
        const res = await fetch(`${apiUrl}api/products/byIds`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ids), // ✅ send raw array, not { ids }
        });
        if (!res.ok) throw new Error("Failed to fetch product details");
        return await res.json(); // full products
    } catch (err) {
        console.error("Error fetching product details:", err);
        return [];
    }
    };


  // Load cart on login
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          const res = await fetch(`${apiUrl}api/users/${user.uid}/cart`);
          if (res.ok) {
            const dbUser = await res.json();
            const cartIds = dbUser.cart || [];

            // ✅ fetch full product objects
            const products = await fetchProductDetails(cartIds);

            setCart(products);
            localStorage.setItem("cart", JSON.stringify(products));
          }
        } catch (err) {
          console.error("Failed to sync cart:", err);
        }
      } else {
        setCart([]);
        localStorage.removeItem("cart");
      }
    });

    return () => unsubscribe();
  }, []);

  // Add to cart
  const addToCart = async (product) => {
    if (!auth.currentUser) {
      alert("Please login first!");
      return;
    }

    try {
      const userId = auth.currentUser.uid;
      await fetch(`${apiUrl}api/users/${userId}/cart/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id || product.id }),
      });

      const newCart = [...cart, product];
      setCart(newCart);
      localStorage.setItem("cart", JSON.stringify(newCart));
    } catch (err) {
      console.error("Failed to add:", err);
    }
  };

  // Remove from cart
  const removeFromCart = async (productId) => {
    if (!auth.currentUser) return;

    try {
      const userId = auth.currentUser.uid;
      await fetch(`${apiUrl}api/users/${userId}/cart/remove`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      const newCart = cart.filter((p) => (p._id || p.id) !== productId);
      setCart(newCart);
      localStorage.setItem("cart", JSON.stringify(newCart));
    } catch (err) {
      console.error("Failed to remove:", err);
    }
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart }}>
      {children}
    </CartContext.Provider>
  );
};
