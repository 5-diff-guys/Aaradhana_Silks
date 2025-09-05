import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import "../styles/nav.css";

function Navbar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { cart } = useCart();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const onLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("cart");
    setUser(null);
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <div className="nav-logo">Kovai Stories</div>
      </div>

      <div className="nav-user">
        <ul className="nav-links">
          <li><Link to="/home">HOME</Link></li>
          <li><Link to="#">PAYMENTS</Link></li>
          <li>
            <Link to="/cart">
              CART ({cart.length})
            </Link>
          </li>
        </ul>
        {user ? (
          <button className="logout-btn" onClick={onLogout}>LOGOUT</button>
        ) : (
          <Link to="/">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
