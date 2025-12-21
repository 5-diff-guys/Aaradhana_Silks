import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import UserProfileDropdown from './UserProfileDropdown';
import "../styles/nav.css";
import API_BASE_URL from '../config/api';

function Navbar() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { cart, fetchCart } = useCart(); // ⚡ Get fetchCart for lazy loading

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
        <Link to="/" className="nav-logo" aria-label="Kovai Stories Home">
          <div className="nav-logo-wrapper">
            <img
              src="/kovai-icon.png"
              alt="Kovai Stories Logo"
              className="nav-logo-img"
            />
          </div>
        </Link>
      </div>

      {/* RIGHT (Desktop) */}
      <div className="nav-right">
        <ul className="nav-links">
          <li><Link to="/home">HOME</Link></li>
          <li>
            <Link to="/cart">CART</Link>
          </li>
        </ul>

        {user ? (
          <UserProfileDropdown user={user} onLogout={onLogout} />
        ) : (
          <Link to="/login" className="desktop-logout-btn">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
