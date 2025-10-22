import React, { useState, useEffect } from 'react';
import { Package } from 'lucide-react';
import UserOrderHistory from './UserOrderHistory';
import '../../../styles/UserManagement.css';

const UserManagement = () => {
  const [usersWithOrders, setUsersWithOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null); // ✅ ADD THIS

  useEffect(() => {
    testAuthentication();
    fetchUsersOrderSummary();
  }, []);

  // ✅ Test if authentication is working
  const testAuthentication = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      console.log('Token exists:', !!token);
      console.log('Token value:', token);
      
      if (!token) {
        setError('No authentication token found. Please login again.');
        return;
      }

      // Test with a simple endpoint first
      const response = await fetch('http://localhost:8089/api/admin/user-orders/test', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      console.log('Auth test response status:', response.status);
      
      if (response.status === 401) {
        setError('Token expired. Please login again.');
        localStorage.removeItem('token');
        window.location.href = '/admin/login';
        return;
      }
      
      if (response.status === 403) {
        setError('Access denied. Admin privileges required.');
        return;
      }

      if (response.ok) {
        const result = await response.text();
        console.log('Auth test successful:', result);
      }
    } catch (error) {
      console.error('Auth test error:', error);
    }
  };

  const fetchUsersOrderSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        setError('No authentication token found');
        return;
      }

      console.log('Fetching users order summary...');
      
      const response = await fetch('http://localhost:8089/api/admin/user-orders/users-summary', {
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (response.status === 401) {
        setError('Session expired. Please login again.');
        localStorage.removeItem('token');
        window.location.href = '/admin/login';
        return;
      }
      
      if (response.status === 403) {
        setError('Access denied. You need admin privileges to view this data.');
        return;
      }
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Users order summary data:', data);
      setUsersWithOrders(data);
      
    } catch (error) {
      console.error('Error fetching users order summary:', error);
      setError('Failed to fetch users order summary: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ ADD THIS FUNCTION
  const handleViewOrders = (user) => {
    setSelectedUser({
      email: user.customerEmail,
      name: user.customerName,
      ...user
    });
  };

  // ✅ ADD THIS FUNCTION
  const handleBackToUsers = () => {
    setSelectedUser(null);
  };

  // ✅ CONDITIONAL RENDERING
  if (selectedUser) {
    return (
      <UserOrderHistory
        userEmail={selectedUser.email}
        userName={selectedUser.name}
        onBack={handleBackToUsers}
      />
    );
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Loading users...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">
          <h3>Error</h3>
          <p>{error}</p>
          <button onClick={fetchUsersOrderSummary} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-management-container">
      <div className="page-header">
        <h2 className="page-title">User Order Management</h2>
        <p className="page-description">
          Manage individual user orders and payment status
        </p>
      </div>

      <div className="users-orders-section">
        <div className="section-header">
          <h3>Users with Orders</h3>
          <span className="users-count">{usersWithOrders.length} customers</span>
        </div>
        
        {usersWithOrders.length === 0 ? (
          <div className="no-data">
            <Package size={48} />
            <p>No customers with orders found</p>
            <small>Orders will appear here once customers make purchases</small>
          </div>
        ) : (
          <div className="users-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                  <th>Pending Orders</th>
                  <th>Pending Payments</th>
                  <th>Last Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersWithOrders.map((user, index) => (
                  <tr key={index}>
                    <td>
                      <div className="customer-info">
                        <div className="customer-name">{user.customerName || 'N/A'}</div>
                        <div className="customer-email">{user.customerEmail}</div>
                      </div>
                    </td>
                    <td className="orders-count">{user.totalOrders}</td>
                    <td className="amount-spent">₹{user.totalAmount?.toFixed(2) || '0.00'}</td>
                    <td className="pending-orders">{user.pendingOrders || 0}</td>
                    <td className="pending-payments">{user.pendingPayments || 0}</td>
                    <td className="last-order">
                      {user.lastOrderDate ? new Date(user.lastOrderDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="actions-cell">
                      <button 
                        className="btn btn-primary view-orders-btn"
                        onClick={() => handleViewOrders(user)}
                      >
                        View Orders
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;