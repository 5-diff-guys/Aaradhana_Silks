import React, { useState, useEffect } from 'react';
import { ArrowLeft, Package, CreditCard, Edit, Check, X } from 'lucide-react';
import '../../../styles/UserOrderHistory.css';

const UserOrderHistory = ({ userEmail, userName, onBack }) => {
  const [orders, setOrders] = useState([]);
  const [userSummary, setUserSummary] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userEmail) {
      fetchUserOrders();
    }
  }, [userEmail]);

  const fetchUserOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8089/api/admin/user-orders/email/${encodeURIComponent(userEmail)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders);
        setUserSummary({
          totalOrders: data.totalOrders,
          totalAmount: data.totalAmount,
          customerEmail: data.customerEmail
        });
      }
    } catch (error) {
      console.error('Error fetching user orders:', error);
      alert('Error fetching user orders: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // ADMIN UPDATES PAYMENT STATUS - THIS IS THE KEY FUNCTION
  const updatePaymentStatus = async (orderId, newStatus) => {
    const remarks = prompt(`Enter remarks for updating payment status to ${newStatus}:`);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8089/api/admin/user-orders/${orderId}/payment-status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          paymentStatus: newStatus,
          remarks: remarks || ''
        })
      });

      if (response.ok) {
        alert('Payment status updated successfully!');
        fetchUserOrders(); // Refresh orders
      } else {
        const error = await response.json();
        alert('Error: ' + error.error);
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Error updating payment status');
    }
  };

  // ADMIN UPDATES ORDER STATUS - THIS IS THE KEY FUNCTION
  const updateOrderStatus = async (orderId, newStatus) => {
    const remarks = prompt(`Enter remarks for updating order status to ${newStatus}:`);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8089/api/admin/user-orders/${orderId}/order-status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderStatus: newStatus,
          remarks: remarks || ''
        })
      });

      if (response.ok) {
        alert('Order status updated successfully!');
        fetchUserOrders(); // Refresh orders
      } else {
        const error = await response.json();
        alert('Error: ' + error.error);
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Error updating order status');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  const getStatusBadgeClass = (status, type) => {
    const baseClass = `status-badge ${type}-status`;
    
    switch (status?.toLowerCase()) {
      case 'pending': return `${baseClass} status-pending`;
      case 'processing': return `${baseClass} status-processing`;
      case 'shipped': return `${baseClass} status-shipped`;
      case 'delivered': return `${baseClass} status-delivered`;
      case 'completed': return `${baseClass} status-completed`;
      case 'failed': return `${baseClass} status-failed`;
      case 'cancelled': return `${baseClass} status-cancelled`;
      default: return `${baseClass} status-unknown`;
    }
  };

  if (loading) {
    return <div className="loading">Loading user orders...</div>;
  }

  return (
    <div className="user-order-history-container">
      {/* Header */}
      <div className="user-order-header">
        <button onClick={onBack} className="back-btn">
          <ArrowLeft size={20} />
          Back to Users
        </button>
        
        <div className="user-info">
          <h2>{userName}'s Orders</h2>
          <p className="user-email">{userEmail}</p>
        </div>
      </div>

      {/* Summary */}
      <div className="user-summary-cards">
        <div className="summary-card">
          <div className="card-content">
            <h3>Total Orders</h3>
            <p className="summary-number">{userSummary.totalOrders}</p>
          </div>
          <Package className="card-icon" />
        </div>
        
        <div className="summary-card">
          <div className="card-content">
            <h3>Total Spent</h3>
            <p className="summary-number">{formatCurrency(userSummary.totalAmount)}</p>
          </div>
          <CreditCard className="card-icon" />
        </div>
      </div>

      {/* Orders Table - WITH ADMIN CONTROLS */}
      <div className="user-orders-table-section">
        <h3>Order History & Management</h3>
        
        <div className="orders-table-container">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Date</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Order Status</th>
                <th>Payment Status</th>
                <th>Payment Method</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="8" className="no-orders">No orders found</td>
                </tr>
              ) : (
                orders.map(order => (
                  <tr key={order.id}>
                    <td className="order-number">
                      <strong>#{order.orderNumber || order.id.slice(-8)}</strong>
                    </td>
                    <td className="order-date">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="order-items">
                      <span className="items-count">{order.items?.length || 0} items</span>
                    </td>
                    <td className="order-amount">
                      <strong>{formatCurrency(order.totalAmount)}</strong>
                    </td>
                    
                    {/* ADMIN CAN CHANGE ORDER STATUS */}
                    <td className="order-status-cell">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className={getStatusBadgeClass(order.orderStatus, 'order')}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="PROCESSING">Processing</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                    
                    {/* ADMIN CAN CHANGE PAYMENT STATUS */}
                    <td className="payment-status-cell">
                      <select
                        value={order.paymentStatus}
                        onChange={(e) => updatePaymentStatus(order.id, e.target.value)}
                        className={getStatusBadgeClass(order.paymentStatus, 'payment')}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="FAILED">Failed</option>
                        <option value="REFUNDED">Refunded</option>
                      </select>
                    </td>
                    
                    <td className="payment-method">
                      <span className={`method-badge ${order.paymentMethod?.toLowerCase()}`}>
                        {order.paymentMethod}
                      </span>
                    </td>
                    
                    <td className="order-actions">
                      {/* Quick Action Buttons */}
                      {order.paymentStatus === 'PENDING' && (
                        <>
                          <button
                            onClick={() => updatePaymentStatus(order.id, 'COMPLETED')}
                            className="quick-action-btn success-btn"
                            title="Mark Payment Complete"
                          >
                            <Check size={12} />
                          </button>
                          <button
                            onClick={() => updatePaymentStatus(order.id, 'FAILED')}
                            className="quick-action-btn danger-btn"
                            title="Mark Payment Failed"
                          >
                            <X size={12} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserOrderHistory;