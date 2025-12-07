import React, { useEffect, useState } from 'react';
import '../../../styles/AdminComplaints.css';
import ADMIN_API_BASE_URL from '../../../config/api';

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    fetch(`${ADMIN_API_BASE_URL}/api/complaints`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Forbidden');
        return res.json();
      })
      .then(data => {
        setComplaints(data);
        setLoading(false);
      })
      .catch(err => {
        alert('Failed to fetch complaints: ' + err.message);
        setComplaints([]);
        setLoading(false);
      });
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusClass = (status) => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'open') return 'status-open';
    if (statusLower === 'closed') return 'status-closed';
    return 'status-pending';
  };

  return (
    <div className="admin-complaints-container">
      <div className="admin-complaints-header">
        <h2 className="admin-complaints-title">User Issues & Complaints</h2>
      </div>

      <div className="complaints-table-wrapper">
        {loading ? (
          <div className="no-complaints">Loading complaints...</div>
        ) : complaints.length === 0 ? (
          <div className="no-complaints">No complaints found</div>
        ) : (
          <table className="admin-complaints-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Order #</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Status</th>
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map(c => (
                <tr key={c.id}>
                  <td className="user-cell">{c.name}</td>
                  <td className="email-cell">{c.email}</td>
                  <td className="order-cell">{c.orderNumber}</td>
                  <td className="subject-cell">{c.subject}</td>
                  <td className="message-cell" title={c.message}>{c.message}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(c.status)}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="created-cell">{formatDate(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminComplaints;