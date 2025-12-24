import React, { useState, useEffect } from 'react';
import { orderService } from "../../../../../services/orderService";
import '../../../styles/OrderManagement.css';
import '../../../styles/StatusDropdowns.css';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if admin is logged in
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      alert('Please login to access admin panel');
      window.location.href = '/admin/login';
      return;
    }
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedOrders = await orderService.getAllOrders();
      setOrders(fetchedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);

      // Check if it's an authentication error
      if (error.message.includes('403') || error.message.includes('Forbidden')) {
        alert('Session expired. Please login again.');
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
        return;
      }

      setError('Failed to fetch orders: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentStatusChange = async (orderId, newPaymentStatus) => {
    try {
      await orderService.updatePaymentStatus(orderId, newPaymentStatus);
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

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      console.log(`Updating order ${orderId} to status: ${newStatus}`);
      await orderService.updateOrderStatus(orderId, newStatus);

      // Update order status in UI
      setOrders(
        orders.map((order) => {
          if (order.id === orderId) {
            // Auto-complete payment when delivered
            const updatedOrder = { ...order, status: newStatus };
            if (newStatus === 'DELIVERED') {
              updatedOrder.paymentStatus = 'COMPLETED';
            }
            return updatedOrder;
          }
          return order;
        })
      );
      alert('Order status updated successfully!');
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status. Please try again.');
    }
  };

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
              <th>Product Images</th>
              <th>Products</th>
              <th>Total</th>
              <th>Payment Method</th>
              <th>Payment Status</th>
              <th>Order Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const orderItems = order.items || order.orderItems || [];
              const firstItem = orderItems[0];
              const remainingCount = orderItems.length - 1;

              return (
                <tr key={order.id}>
                  <td className="order-id">#{order.id}</td>
                  <td>{order.customerName || 'N/A'}</td>
                  <td>
                    <div className="product-images-cell">
                      {firstItem?.image ? (
                        <div className="product-thumbnail-container">
                          <img
                            src={firstItem.image}
                            alt={firstItem.name || 'Product'}
                            className="product-thumbnail"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/50?text=No+Image';
                            }}
                          />
                          {remainingCount > 0 && (
                            <span className="more-products-badge">+{remainingCount}</span>
                          )}
                        </div>
                      ) : (
                        <div className="no-image-placeholder">No Image</div>
                      )}
                    </div>
                  </td>
                  <td>{orderItems.length || 0} items</td>
                  <td>₹{order.total || order.totalAmount}</td>
                  <td>
                    <span className={`method-badge ${order.paymentMethod?.toLowerCase()}`}>
                      {order.paymentMethod || 'N/A'}
                    </span>
                  </td>
                  <td>
                    {order.paymentStatus?.toUpperCase() !== 'COMPLETED' ? (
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
                        {order.paymentStatus}
                      </span>
                    )}
                  </td>
                  <td>
                    <select
                      value={order.status || 'CONFIRMED'}
                      onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                      className="order-status-select"
                      disabled={order.status === 'DELIVERED' || order.status === 'CANCELLED'}
                    >
                      <option value="PENDING"> Pending</option>
                      <option value="CONFIRMED"> Confirmed</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="SHIPPED"> Shipped</option>
                      <option value="OUT_FOR_DELIVERY"> Out for Delivery</option>
                      <option value="DELIVERED"> Delivered</option>
                      <option value="CANCELLED"> Cancelled</option>
                    </select>
                  </td>
                  <td>{order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'N/A'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="order-management-container">
      <div className="page-header">
        <h2 className="page-title">📦 Order Management</h2>
        <button onClick={fetchOrders} className="btn btn-secondary">
          🔄 Refresh Orders
        </button>
      </div>
      <div className="email-notice">
        ✉️ <strong>Email notifications enabled!</strong> Customers will be notified when you update order status.
      </div>
      {renderOrdersTable()}
    </div>
  );
};

export default OrderManagement;