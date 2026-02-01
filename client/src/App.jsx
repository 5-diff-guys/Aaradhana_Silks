import Authpage from "./component/Auth"; 
import Home from "./component/Home";
import Landing from "./component/Landing";
import Cart from "./component/Cart";
import WhatsAppCart from "./component/WhatsAppCart";
import ProductDetail from "./component/ProductDetail";
import Checkout from './component/Checkout';
import OrderDetails from './component/OrderDetails';
import MyOrders from './component/MyOrders';
import MyProfile from './component/MyProfile';
import OrderTracking from './component/OrderTracking';
import ReturnExchange from './component/ReturnExchange';
import Wishlist from './component/Wishlist';
import OrderConfirmation from './component/OrderConfirmation';
import OrderSuccess from './component/OrderSuccess';
import TrendingCarousel from './component/TrendingCarousel';
import CouponManager from './component/CouponManager';
import CustomerSupport from './component/CustomerSupport';
import NotificationCenter from './component/NotificationCenter';
import AddressBook from './component/AddressBook';
import PaymentMethods from './component/PaymentMethods';
import NotFound from './component/NotFound';
import Footer from './component/Footer';
import ResetPassword from './component/ResetPassword';
import { useLocation } from "react-router-dom";
import { useEffect } from 'react';
import {Routes , Route, Navigate} from "react-router-dom";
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

  useEffect(() => {
    // Scroll to the top of the page (header) on refresh
    window.scrollTo(0, 0);
  }, []);

  const location = useLocation();

  return (
    <CartProvider>
      <Routes>
        {/* ✅ CHANGED: Home is now the default route */}
        <Route path="/" element={<Landing />} />
        <Route path="/home" element={<Home />} />
        
        {/* ✅ PUBLIC ROUTES - Anyone can view */}
        <Route path="/product/:id" element={<ProductDetail />} />
        
        {/* ✅ AUTHENTICATION ROUTES */}
        <Route path="/login" element={<Authpage />} />
        <Route path="/register" element={<Authpage />} />
        <Route path="/forgot-password" element={<Authpage />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* ✅ PROTECTED ROUTES - Need login */}
        <Route path="/cart" element={
          <ProtectedRoute>
            <Cart />
          </ProtectedRoute>
        } />
        <Route path="/whatsapp-cart" element={
          <ProtectedRoute>
            <WhatsAppCart />
          </ProtectedRoute>
        } />
        <Route path="/my-orders" element={
          <ProtectedRoute>
            <MyOrders />
          </ProtectedRoute>
        } />
        <Route path="/my-profile" element={
          <ProtectedRoute>
            <MyProfile />
          </ProtectedRoute>
        } />
        <Route path="/checkout" element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        } />
        <Route path="/order-details/:orderId" element={
          <ProtectedRoute>
            <OrderDetails />
          </ProtectedRoute>
        } />
        <Route path="/track/:orderId" element={
          <ProtectedRoute>
            <OrderTracking />
          </ProtectedRoute>
        } />
        <Route path="/order/:orderId" element={
          <ProtectedRoute>
            <OrderDetails />
          </ProtectedRoute>
        } />
        <Route path="/return-exchange/:orderId" element={
          <ProtectedRoute>
            <ReturnExchange />
          </ProtectedRoute>
        } />
        <Route path="/wishlist" element={
          <ProtectedRoute>
            <Wishlist />
          </ProtectedRoute>
        } />
        <Route path="/order-confirmation" element={
          <ProtectedRoute>
            <OrderConfirmation />
          </ProtectedRoute>
        } />
        <Route path="/order-success" element={
          <ProtectedRoute>
            <OrderSuccess />
          </ProtectedRoute>
        } />
        <Route path="/coupons" element={
          <ProtectedRoute>
            <CouponManager />
          </ProtectedRoute>
        } />
        <Route path="/address-book" element={
          <ProtectedRoute>
            <AddressBook />
          </ProtectedRoute>
        } />
        <Route path="/payment-methods" element={
          <ProtectedRoute>
            <PaymentMethods />
          </ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute>
            <NotificationCenter />
          </ProtectedRoute>
        } />
        <Route path="/support" element={
          <ProtectedRoute>
            <CustomerSupport />
          </ProtectedRoute>
        } />
        <Route path="/customer-support" element={<CustomerSupport />} />

        {/* ✅ ERROR HANDLING */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      {/* ✅ Correct way to conditionally render Footer */}
      {location.pathname !== '/login' &&
       location.pathname !== '/wishlist'&&
        location.pathname !== '/cart' &&
         location.pathname !== '/whatsapp-cart' &&
          location.pathname !== '/my-profile' &&
          location.pathname !== '/my-orders' &&
          location.pathname !== '/checkout' &&
          location.pathname !== '/customer-support' &&
          location.pathname !== "/NotFound" &&
          <Footer />}
    </CartProvider>
  );
}

export default App;


