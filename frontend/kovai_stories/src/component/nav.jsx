import { Link, useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import "../styles/nav.css";

function Navbar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { cart } = useCart();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const onLogout = async () => {
    await signOut(auth);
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
