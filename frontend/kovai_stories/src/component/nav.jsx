import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import "../styles/nav.css";

function Navbar() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { cart } = useCart();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const handleResize = () => {
      if (window.innerWidth > 768) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const onLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("cart");
    setUser(null);
    setMenuOpen(false);
    navigate("/");
  };

  return (
    <nav className="navbar">
      {/* LEFT */}
      <div className="nav-left">
        <div className="nav-logo">Kovai Stories</div>
      </div>

      {/* RIGHT (Desktop) */}
      <div className="nav-right">
        <ul className="nav-links">
          <li><Link to="/home">HOME</Link></li>
          <li><Link to="/whatsapp-cart">ORDER</Link></li>
          <li>
            <Link to="/cart">CART ({cart.length})</Link>
          </li>
          {/* ✅ ADD My Orders link - only show when user is logged in */}
          {user && (
            <li>
              <Link to="/my-orders" className="my-orders-link">My Orders</Link>
            </li>
          )}
        </ul>
        {user ? (
          <button className="desktop-logout-btn" onClick={onLogout}>
            LOGOUT
          </button>
        ) : (
          <Link to="/">Login</Link>
        )}
      </div>

      {/* Hamburger Icon (Mobile) */}
      <div
        className="hamburger"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <span></span>
        <span></span>
        <span></span>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${menuOpen ? "active" : ""}`}>
        <Link to="/home" onClick={() => setMenuOpen(false)}>HOME</Link>
        <Link to="/whatsapp-cart" onClick={() => setMenuOpen(false)}>ORDER</Link>
        <Link to="/cart" onClick={() => setMenuOpen(false)}>
          CART ({cart.length})
        </Link>
        {/* ✅ ADD My Orders link in mobile menu - only show when user is logged in */}
        {user && (
          <Link to="/my-orders" className="my-orders-link" onClick={() => setMenuOpen(false)}>
            My Orders
          </Link>
        )}
        {user ? (
          <button
            className="logout-btn"
            onClick={onLogout}
          >
            LOGOUT
          </button>
        ) : (
          <Link to="/" onClick={() => setMenuOpen(false)}>Login</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
