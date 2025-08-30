import Navbar from "./nav";
import "../styles/home.css";

function Home() {
  return (
    <>
      <Navbar />
      <div className="main-content">
        <div style={{ padding: "40px", textAlign: "center" }}>
          <h1>Welcome to MyShop 🛍️</h1>
          <p>Browse amazing products and add them to your cart!</p>
        </div>
      </div>
    </>
  );
}

export default Home;
