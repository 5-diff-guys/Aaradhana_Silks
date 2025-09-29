import React from 'react';

const OrderManagement = () => (
  <div>
    <h2 className="page-title">Order Management</h2>
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <th>Order #</th>
            <th>User</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {/* Example row */}
          <tr>
            <td>#1001</td>
            <td>John Doe</td>
            <td>$1247</td>
            <td>
              <span className="badge badge-success">completed</span>
            </td>
            <td>2024-09-21</td>
            <td>
              <button className="btn btn-outline" title="View">👁️</button>
              <button className="btn btn-outline" title="Delete">🗑️</button>
            </td>
          </tr>
          {/* Add more rows as needed */}
        </tbody>
      </table>
    </div>
  </div>
);

export default OrderManagement;