import Authpage from "./component/Auth"; 
import Home from "./component/Home";
import Cart from "./component/Cart";
import WhatsAppCart from "./component/WhatsAppCart";
import {Routes , Route} from "react-router-dom";
import { CartProvider } from "./context/CartContext";

// ✅ Protected Route Component - only redirects to login, doesn't block
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" state={{ from: window.location.pathname, message: 'Please login to continue' }} replace />;
  }
  return children;
};

function App() {
  return (
    <CartProvider>
      <Routes>
        {/* ✅ CHANGED: Home is now the default route */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/whatsapp-cart" element={<WhatsAppCart />} />
      </Routes>
    </CartProvider>
  );
}

export default App;


