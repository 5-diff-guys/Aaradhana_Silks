import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const apiUrl = "http://localhost:8081/";
  const [cart, setCart] = useState([]);

  const fetchProductDetails = async (ids) => {
    try {
      const res = await fetch(`${apiUrl}api/products/byIds`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ids),
      });
      if (!res.ok) throw new Error("Failed to fetch product details");
      return await res.json();
    } catch (err) {
      console.error("Error fetching product details:", err);
      return [];
    }
  };

  // Load cart when user logs in
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser?.id) {
      const fetchCart = async () => {
        try {
          const res = await fetch(`${apiUrl}api/users/${storedUser.id}/cart`);
          if (res.ok) {
            const dbUser = await res.json();
            const cartIds = dbUser.cart || [];
            const products = await fetchProductDetails(cartIds);
            setCart(products);
            localStorage.setItem("cart", JSON.stringify(products));
          }
        } catch (err) {
          console.error("Failed to sync cart:", err);
        }
      };
      fetchCart();
    } else {
      setCart([]);
      localStorage.removeItem("cart");
    }
  }, []);

  // Add to cart
  const addToCart = async (product) => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser?.id) {
      alert("Please login first!");
      return;
    }

    try {
      await fetch(`${apiUrl}api/users/${storedUser.id}/cart/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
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
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser?.id) return;

    try {
      await fetch(`${apiUrl}api/users/${storedUser.id}/cart/remove`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    <CartContext.Provider value={{ cart, addToCart, removeFromCart }}>
      {children}
    </CartContext.Provider>
  );
};
