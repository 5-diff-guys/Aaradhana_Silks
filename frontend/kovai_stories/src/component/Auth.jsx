import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/auth.css";

function Authpage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const navigate = useNavigate();
  const { setUser } = useCart();

  const apiUrl = "https://kovai-stories.onrender.com/";

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${apiUrl}api/users/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, cart: [] }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Signup failed");
      }

      const { user, token } = await res.json();
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);

      const cartRes = await fetch(`${apiUrl}api/users/${user.id}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const dbUser = await cartRes.json();
      localStorage.setItem("cart", JSON.stringify(dbUser.cart || []));

      setUser(user);
      navigate("/home");
    } catch (err) {
      alert(err.message);
    }
  };


  const handleSignin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${apiUrl}api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) throw new Error("Invalid credentials");

      const { user, token } = await res.json();
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);
      setUser(user);


      const cartRes = await fetch(`${apiUrl}api/users/${user.id}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const dbUser = await cartRes.json();
      localStorage.setItem("cart", JSON.stringify(dbUser.cart || []));

      const cartRes = await fetch(`${apiUrl}api/users/${user.id}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const dbUser = await cartRes.json();
      localStorage.setItem("cart", JSON.stringify(dbUser.cart || []));

      const from = location.state?.from || '/home';
      navigate(from);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className={`container ${isSignUp ? "right-panel-active" : ""}`} id="container">

      <div className="form-container sign-up-container">
        <form onSubmit={handleSignup}>
          <h1>Create Account</h1>
          <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit">Sign Up</button>
        </form>
      </div>


      <div className="form-container sign-in-container">
        <form onSubmit={handleSignin}>
          <h1>Sign in</h1>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit">Sign In</button>
        </form>
      </div>


      <div className="overlay-container">
        <div className="overlay">
          <div className="overlay-panel overlay-left">
            <h1>Welcome Back!</h1>
            <p>To keep connected with us please login with your personal info</p>
            <button className="ghost" type="button" onClick={() => setIsSignUp(false)}>Sign In</button>
          </div>
          <div className="overlay-panel overlay-right">
            <h1>Hello, Friend!</h1>
            <p>Enter your personal details and start journey with us</p>
            <button className="ghost" type="button" onClick={() => setIsSignUp(true)}>Sign Up</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Authpage;
