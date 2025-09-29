import React, { useState, useEffect } from 'react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [cartDetails, setCartDetails] = useState(null);
  const [showCartModal, setShowCartModal] = useState(false);

  useEffect(() => {
    fetch('http://localhost:8089/api/users')
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.error('Failed to fetch users:', err));
  }, []);

  const userId = 'someUserId'; // Replace with actual user ID
  const token = 'someAuthToken'; // Replace with actual token

  useEffect(() => {
    fetch(`http://localhost:8089/api/users/${userId}/cart`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        // data.cart contains the user's cart
      });
  }, [userId, token]);

  const handleViewCart = (userId) => {
    fetch(`http://localhost:8089/api/users/${userId}/cart`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        // Show cart details in a modal or section
        setCartDetails(data.cart);
        setShowCartModal(true);
      });
  };

  return (
    <div style={{ width: "100%" }}>
      <h2 className="text-2xl font-bold">User Management</h2>
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: "20%" }}>User</th>
              <th style={{ width: "30%" }}>Email</th>
              <th style={{ width: "15%" }}>Role</th>
              <th style={{ width: "15%" }}>Status</th>
              <th style={{ width: "20%" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id || user.id}>
                <td>{user.name || '-'}</td>
                <td>{user.email}</td>
                <td>{user.role || 'User'}</td>
                <td>
                  <span className={`badge ${user.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                    {user.status || 'active'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-outline" title="Edit">✏️</button>
                  <button className="btn btn-outline" title="Delete">🗑️</button>
                  <button onClick={() => handleViewCart(user._id)}>View Cart</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showCartModal && cartDetails && (
        <div className="cart-modal">
          <h3>User Cart Details</h3>
          <pre>{JSON.stringify(cartDetails, null, 2)}</pre>
          <button onClick={() => setShowCartModal(false)}>Close</button>
        </div>
      )}
    </div>
  );
};

export default UserManagement;