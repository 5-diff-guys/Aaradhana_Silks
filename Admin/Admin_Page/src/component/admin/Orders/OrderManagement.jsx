import React, { useState, useEffect } from 'react';
import { orderService } from "../../../../../services/orderService";// ✅ FIXED - Changed from default import to named import
import '../../../styles/OrderManagement.css';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  // Fetch orders from the server
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedOrders = await orderService.getAllOrders();
      setOrders(fetchedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Failed to fetch orders: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Add payment status change handler
  const handlePaymentStatusChange = async (orderId, newPaymentStatus) => {
    try {
      await orderService.updatePaymentStatus(orderId, newPaymentStatus);

      // Update local state
      setOrders(
        orders.map((order) =>
          order.id === orderId ? { ...order, paymentStatus: newPaymentStatus } : order
        )
      );

      alert('Payment status updated successfully!');
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Failed to update payment status: ' + error.message);
    }
  };

  // Enhanced order table rendering
  const renderOrdersTable = () => {
    if (loading) {
      return <div className="loading">Loading orders...</div>;
    }

    if (error) {
      return (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchOrders} className="btn btn-primary">Retry</button>
        </div>
      );
    }

    if (orders.length === 0) {
      return <div className="no-orders">No orders found</div>;
    }

    return (
      <div className="table-container">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Products</th>
              <th>Total</th>
              <th>Payment Method</th>
              <th>Payment Status</th>
              <th>Order Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="order-id">#{order.id}</td>
                <td>{order.customerName || 'N/A'}</td>
                <td>{order.items?.length || order.orderItems?.length || 0} items</td>
                <td>₹{order.total || order.totalAmount}</td>
                <td>
                  <span className={`method-badge ${order.paymentMethod?.toLowerCase()}`}>
                    {order.paymentMethod || 'N/A'}
                  </span>
                </td>
                <td>
                  {order.paymentMethod === 'COD' ? (
                    <select
                      value={order.paymentStatus || 'PENDING'}
                      onChange={(e) => handlePaymentStatusChange(order.id, e.target.value)}
                      className="payment-status-select"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="FAILED">Failed</option>
                    </select>
                  ) : (
                    <span className={`status-badge ${order.paymentStatus?.toLowerCase()}`}>
                      {order.paymentStatus || 'COMPLETED'}
                    </span>
                  )}
                </td>
                <td>
                  <span className={`status-badge ${order.status?.toLowerCase()}`}>
                    {order.status || order.orderStatus || 'PENDING'}
                  </span>
                </td>
                <td>{order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'N/A'}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-view" title="View Details">
                      👁️
                    </button>
                    <button className="btn-complete" title="Mark Complete">
                      ✅
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="order-management-container">
      <div className="page-header">
        <h2 className="page-title">Order Management</h2>
        <button onClick={fetchOrders} className="btn btn-secondary">
          Refresh Orders
        </button>
      </div>
      {renderOrdersTable()}
    </div>
  );
};

export default OrderManagement;