import React, { useState, useEffect } from 'react';
import '../../../styles/PaymentManagement.css';

const PaymentManagement = () => {
  const [orders, setOrders] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, completed, failed

  useEffect(() => {
    fetchOrders();
    fetchPaymentSummary();
  }, [filter]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      let url = 'http://localhost:8089/api/admin/orders/list';
      
      if (filter === 'pending') {
        url = 'http://localhost:8089/api/admin/orders/pending-payments';
      }

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        let filteredOrders = data;
        
        if (filter !== 'all' && filter !== 'pending') {
          filteredOrders = data.filter(order => 
            order.paymentStatus?.toLowerCase() === filter.toLowerCase()
          );
        }
        
        setOrders(filteredOrders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentSummary = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8089/api/admin/orders/payment-summary', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPaymentSummary(data);
      }
    } catch (error) {
      console.error('Error fetching payment summary:', error);
    }
  };

  // Enhanced payment status update handler
  const handlePaymentStatusChange = async (orderId, newPaymentStatus, remarks = '') => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8089/api/admin/orders/${orderId}/update-payment-status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          paymentStatus: newPaymentStatus,
          remarks: remarks
        })
      });

      if (response.ok) {
        // Update local state
        setOrders(orders.map(order => 
          order.id === orderId 
            ? { ...order, paymentStatus: newPaymentStatus } 
            : order
        ));
        
        // Refresh payment summary
        fetchPaymentSummary();
        
        alert(`Payment status updated to ${newPaymentStatus} successfully!`);
      } else {
        throw new Error('Failed to update payment status');
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Failed to update payment status: ' + error.message);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'status-completed';
      case 'pending': return 'status-pending';
      case 'failed': return 'status-failed';
      default: return 'status-unknown';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  if (loading) {
    return <div className="loading">Loading payment data...</div>;
  }

  return (
    <div className="payment-management-container">
      <div className="payment-header">
        <h2 className="page-title">Payment Management</h2>
        
        {/* Payment Summary Cards */}
        <div className="payment-summary-grid">
          <div className="summary-card total-revenue">
            <div className="card-content">
              <h3>Total Revenue</h3>
              <p className="amount">{formatCurrency(paymentSummary.totalRevenue || 0)}</p>
            </div>
            <div className="card-icon">💰</div>
          </div>
          
          <div className="summary-card pending-payments">
            <div className="card-content">
              <h3>Pending Payments</h3>
              <p className="amount">{formatCurrency(paymentSummary.pendingAmount || 0)}</p>
              <span className="count">({paymentSummary.pendingPayments || 0} orders)</span>
            </div>
            <div className="card-icon">⏳</div>
          </div>
          
          <div className="summary-card completed-payments">
            <div className="card-content">
              <h3>Completed Payments</h3>
              <p className="count">{paymentSummary.completedPayments || 0} orders</p>
            </div>
            <div className="card-icon">✅</div>
          </div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="filter-buttons">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Orders
        </button>
        <button 
          className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          Pending Payments
        </button>
        <button 
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          Completed
        </button>
        <button 
          className={`filter-btn ${filter === 'failed' ? 'active' : ''}`}
          onClick={() => setFilter('failed')}
        >
          Failed
        </button>
      </div>

      {/* Orders Table */}
      <div className="payment-table-container">
        <table className="payment-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Payment Method</th>
              <th>Payment Status</th>
              <th>Order Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-data">No orders found</td>
              </tr>
            ) : (
              orders.map(order => (
                <tr key={order.id}>
                  <td className="order-id">#{order.id}</td>
                  <td className="customer-info">
                    <div className="customer-name">{order.customerName}</div>
                    <div className="customer-email">{order.customerEmail}</div>
                  </td>
                  <td className="order-amount">{formatCurrency(order.total)}</td>
                  <td className="payment-method">
                    <span className={`method-badge ${order.paymentMethod?.toLowerCase()}`}>
                      {order.paymentMethod}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusBadgeClass(order.paymentStatus)}`}>
                      {order.paymentStatus || 'PENDING'}
                    </span>
                  </td>
                  <td className="order-date">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="payment-actions">
                    {order.paymentStatus === 'PENDING' && (
                      <>
                        <button
                          className="action-btn confirm-btn"
                          onClick={() => handlePaymentStatusChange(order.id, 'COMPLETED', 'Payment confirmed by admin')}
                          title="Confirm Payment"
                        >
                          ✅ Confirm
                        </button>
                        <button
                          className="action-btn reject-btn"
                          onClick={() => {
                            const reason = prompt('Reason for payment failure:');
                            if (reason) {
                              handlePaymentStatusChange(order.id, 'FAILED', reason);
                            }
                          }}
                          title="Mark as Failed"
                        >
                          ❌ Failed
                        </button>
                      </>
                    )}
                    {order.paymentStatus === 'COMPLETED' && (
                      <button
                        className="action-btn revert-btn"
                        onClick={() => handlePaymentStatusChange(order.id, 'PENDING', 'Reverted by admin')}
                        title="Revert to Pending"
                      >
                        🔄 Revert
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentManagement;