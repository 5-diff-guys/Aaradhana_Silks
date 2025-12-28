import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLogin from './component/admin/Auth/AdminLogin';
import AdminLayout from './layout/AdminLayout';
import Dashboard from './component/admin/Dashboard/Dashboard';
import ProductManagement from './component/admin/Products/ProductManagement';
import OrderManagement from './component/admin/Orders/OrderManagement';
import UserManagement from './component/admin/Users/UserManagement';
import NotificationCenter from './component/admin/Notifications/NotificationCenter';
import SystemSettings from './component/admin/Settings/SystemSettings';
import PaymentManagement from './component/admin/Orders/PaymentManagement';
import UserOrderHistory from './component/admin/Users/UserOrderHistory';
import AdminComplaints from './component/admin/Users/AdminComplaints';
import ReturnExchangeManagement from './component/admin/ReturnExchange/ReturnExchangeManagement';

// ✅ Protected Route Component - Check if admin is logged in
const ProtectedRoute = ({ children }) => {
  const adminToken = localStorage.getItem('adminToken');

  if (!adminToken) {
    // ✅ If no token, redirect to login
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

// ✅ Public Route Component - Redirect if already logged in
const PublicRoute = ({ children }) => {
  const adminToken = localStorage.getItem('adminToken');

  if (adminToken) {
    // ✅ If token exists, redirect to dashboard
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* ✅ Login Route - Public (redirects to dashboard if logged in) */}
        <Route
          path="/admin/login"
          element={
            <PublicRoute>
              <AdminLogin />
            </PublicRoute>
          }
        />

        {/* ✅ Protected Admin Routes */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="return-exchange" element={<ReturnExchangeManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="users/:userId/orders" element={<UserOrderHistory />} />
          <Route path="notifications" element={<NotificationCenter />} />
          <Route path="payments" element={<PaymentManagement />} />
          <Route path="settings" element={<SystemSettings />} />
          <Route path="complaints" element={<AdminComplaints />} />
        </Route>

        {/* ✅ Root redirect - Always go to login first */}
        <Route path="/" element={<Navigate to="/admin/login" replace />} />

        {/* ✅ Catch all - redirect to login */}
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;