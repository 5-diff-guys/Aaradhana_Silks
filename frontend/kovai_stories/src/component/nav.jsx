import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import UserProfileDropdown from './UserProfileDropdown'; // ✅ Add this import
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
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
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
        </ul>
        
        {/* ✅ Replace logout button with profile dropdown */}
        {user ? (
          <UserProfileDropdown user={user} onLogout={onLogout} />
        ) : (
          <Link to="/login" className="desktop-logout-btn">Login</Link>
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
        <Link to="/whatsapp-cart" onClick={() => setMenuOpen(false)}>ORDER</Link> {/* ✅ Keep WhatsApp cart */}
        <Link to="/cart" onClick={() => setMenuOpen(false)}>
          CART ({cart.length})
        </Link>
        
        {/* ✅ Mobile menu options when logged in */}
        {user ? (
          <button className="desktop-logout-btn" onClick={onLogout}>
            LOGOUT
          </button>
        ) : (
          <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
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
