import Authpage from "./component/Auth"; 
import Home from "./component/Home";
import Cart from "./component/Cart";
import WhatsAppCart from "./component/WhatsAppCart";
import ProductDetail from "./component/ProductDetail";
import Checkout from './component/Checkout';
import OrderDetails from './component/OrderDetails';
import MyOrders from './component/MyOrders';
import MyProfile from './component/MyProfile';
import EnhancedProductList from './component/EnhancedProductList';
import OrderTracking from './component/OrderTracking';
import ReturnExchange from './component/ReturnExchange';
import Wishlist from './component/Wishlist';
import OrderConfirmation from './component/OrderConfirmation';
import OrderSuccess from './component/OrderSuccess';
import SearchAndFilter from './component/SearchAndFilter';
import TrendingCarousel from './component/TrendingCarousel';
import AdvancedFilters from './component/AdvancedFilters';
import CouponManager from './component/CouponManager';
import CustomerSupport from './component/CustomerSupport';
import NotificationCenter from './component/NotificationCenter';
import AddressBook from './component/AddressBook';
import PaymentMethods from './component/PaymentMethods';
import NotFound from './component/NotFound';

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
  return (
    <CartProvider>
      <Routes>
        {/* ✅ CHANGED: Home is now the default route */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        
        {/* ✅ PUBLIC ROUTES - Anyone can view */}
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/products" element={<EnhancedProductList />} />
        <Route path="/search" element={<EnhancedProductList />} />
        <Route path="/search-filters" element={<SearchAndFilter />} />
        <Route path="/advanced-filters" element={<AdvancedFilters />} />
        
        {/* ✅ AUTHENTICATION ROUTES */}
        <Route path="/login" element={<Authpage />} />
        <Route path="/register" element={<Authpage />} />
        <Route path="/forgot-password" element={<Authpage />} />
        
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

        {/* ✅ ERROR HANDLING */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </CartProvider>
  );
}

export default App;


