import React, { useState, useEffect } from 'react';
import { returnExchangeService } from '../../../../../services/returnExchangeService';
import '../../../styles/ReturnExchangeManagement.css';

const ReturnExchangeManagement = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const adminToken = localStorage.getItem('adminToken');
        if (!adminToken) {
            alert('Please login to access admin panel');
            window.location.href = '/admin/login';
            return;
        }
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await returnExchangeService.getAllRequests();
            setRequests(data);
        } catch (err) {
            console.error('Fetch error:', err);
            setError('Failed to load requests. Please check your connection or login again.');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            await returnExchangeService.updateRequestStatus(id, status);
            setRequests(prev => prev.map(req => req.id === id ? { ...req, status } : req));
            alert(`Request marked as ${status}`);
        } catch (err) {
            console.error('Update error:', err);
            alert('Failed to update status.');
        }
    };

    if (loading) return (
        <div className="admin-view-state">
            <p>Loading requests...</p>
        </div>
    );

    return (
        <div className="return-mgmt-container">
            <div className="mgmt-header">
                <h2>Return/Exchange Management</h2>
                <button className="refresh-btn" onClick={fetchRequests}>Refresh Records</button>
            </div>

            {error && <div className="admin-error">{error}</div>}

            <div className="table-wrapper">
                <table className="mgmt-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Order</th>
                            <th>Customer</th>
                            <th>Type</th>
                            <th>Reason</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {requests.length === 0 ? (
                            <tr><td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>No requests found.</td></tr>
                        ) : (
                            requests.map(req => (
                                <tr key={req.id}>
                                    <td>#{req.id.toString().slice(-6)}</td>
                                    <td>#{req.orderId}</td>
                                    <td>{req.customerName || 'N/A'}</td>
                                    <td>
                                        <span className={`tag tag-${req.requestType.toLowerCase()}`}>
                                            {req.requestType.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="reason-text">{req.reason}</td>
                                    <td>
                                        <span className={`status-pill pill-${req.status.toLowerCase()}`}>
                                            {req.status}
                                        </span>
                                    </td>
                                    <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <div className="action-row">
                                            {req.status === 'PENDING' && (
                                                <>
                                                    <button className="act-btn approve" onClick={() => handleUpdateStatus(req.id, 'APPROVED')}>Approve</button>
                                                    <button className="act-btn reject" onClick={() => handleUpdateStatus(req.id, 'REJECTED')}>Reject</button>
                                                </>
                                            )}
                                            {req.status === 'APPROVED' && (
                                                <button className="act-btn complete" onClick={() => handleUpdateStatus(req.id, 'COMPLETED')}>Complete</button>
                                            )}
                                        </div>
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

export default ReturnExchangeManagement;
