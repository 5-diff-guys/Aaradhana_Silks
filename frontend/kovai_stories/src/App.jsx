import Authpage from "./component/Auth"; 
import Home from "./component/Home";
import Cart from "./component/Cart";
import WhatsAppCart from "./component/WhatsAppCart";
import ProductDetail from "./component/ProductDetail";
import Checkout from './component/Checkout';
import OrderDetails from './component/OrderDetails';
import MyOrders from './component/MyOrders';
import MyProfile from './component/MyProfile'; // ✅ Add this import
import EnhancedProductList from './component/EnhancedProductList';
import OrderTracking from './component/OrderTracking'; // Add this import
import {Routes , Route} from "react-router-dom";
import { CartProvider } from "./context/CartContext";

function App() {
  return (
    <CartProvider>
      <Routes>
        <Route path="/" element={<Authpage />} />
        <Route path="/home" element={<Home />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/whatsapp-cart" element={<WhatsAppCart />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/my-orders" element={<MyOrders />} />
        <Route path="/my-profile" element={<MyProfile />} /> {/* ✅ Add this route */}
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/products" element={<EnhancedProductList />} />
        <Route path="/search" element={<EnhancedProductList />} />
        <Route path="/order-details/:orderId" element={<OrderDetails />} />
        <Route path="/track/:orderId" element={<OrderTracking />} /> // Add this route
        <Route path="/order/:orderId" element={<OrderDetails />} /> {/* Add this route */}
      </Routes>
    </CartProvider>
  );
}

export default App;


