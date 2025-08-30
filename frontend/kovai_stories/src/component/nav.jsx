import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import "../styles/nav.css";

function Navbar() {

    const navigate = useNavigate();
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
          <li><Link to="#">CART</Link></li>
        </ul>
        <button className="logout-btn" onClick={onLogout}>LOGOUT</button>
      </div>
    </nav>
  );
}

export default Navbar;
