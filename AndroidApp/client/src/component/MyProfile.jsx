import React, { useState, useEffect } from 'react';
import Navbar from './nav';
import '../styles/MyProfile.css';
import API_BASE_URL from '../config/api';

const MyProfile = () => {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setEditData({
        name: parsedUser.name || '',
        phone: parsedUser.phone || '',
        address: parsedUser.address || '',
        city: parsedUser.city || '',
        state: parsedUser.state || '',
        pincode: parsedUser.pincode || ''
      });
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage('');

    try {
      // Make API call to update user profile
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/users/update-profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editData)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        console.log('API Response:', updatedUser);

        // Create merged user with data from editData (what we know we sent)
        const mergedUser = {
          ...user,  // Keep existing user data (id, email, createdAt, etc.)
          name: editData.name,
          phone: editData.phone,
          address: editData.address,
          city: editData.city,
          state: editData.state,
          pincode: editData.pincode,
          // Preserve critical fields
          email: user.email,
          id: user.id
        };

        console.log('Merged User Data:', mergedUser);

        // Update local storage
        localStorage.setItem('user', JSON.stringify(mergedUser));
        setUser(mergedUser);
        setIsEditing(false);
        setMessage('Profile updated successfully!');

        // Auto-hide message after 3 seconds
        setTimeout(() => setMessage(''), 3000);
      } else {
        const errorText = await response.text();
        console.error('API Error:', errorText);
        setMessage('Failed to update profile. Please try again.');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('Error updating profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({
      name: user?.name || '',
      phone: user?.phone || '',
      address: user?.address || '',
      city: user?.city || '',
      state: user?.state || '',
      pincode: user?.pincode || ''
    });
    setMessage('');
  };

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="profile-container">
          <div className="profile-card">
            <h2>Please login to view profile</h2>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="profile-container">
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar-large">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="profile-title">
              <h1>My Profile</h1>
              <p>Manage your account information</p>
            </div>
          </div>

          {message && (
            <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          <div className="profile-content">
            {!isEditing ? (
              // View Mode
              <div className="profile-view">
                <div className="info-grid">
                  <div className="info-item">
                    <label>Full Name</label>
                    <p>{user.name || 'Not provided'}</p>
                  </div>

                  <div className="info-item">
                    <label>Email Address</label>
                    <p>{user.email}</p>
                  </div>

                  <div className="info-item">
                    <label>Phone Number</label>
                    <p>{user.phone || 'Not provided'}</p>
                    {!user.phone && (
                      <span className="add-info">Click edit to add phone number</span>
                    )}
                  </div>

                  <div className="info-item">
                    <label>Address</label>
                    <p>{user.address || 'Not provided'}</p>
                  </div>

                  <div className="info-item">
                    <label>City</label>
                    <p>{user.city || 'Not provided'}</p>
                  </div>

                  <div className="info-item">
                    <label>State</label>
                    <p>{user.state || 'Not provided'}</p>
                  </div>

                  <div className="info-item">
                    <label>PIN Code</label>
                    <p>{user.pincode || 'Not provided'}</p>
                  </div>

                  <div className="info-item">
                    <label>Member Since</label>
                    <p>{new Date(user.createdAt || Date.now()).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="profile-actions">
                  <button
                    className="edit-btn"
                    onClick={() => setIsEditing(true)}
                  >
                    ✏️ Edit Profile
                  </button>
                </div>
              </div>
            ) : (
              // Edit Mode
              <div className="profile-edit">
                <div className="edit-grid">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={editData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={user.email}
                      disabled
                      className="disabled-input"
                    />
                    <small>Email cannot be changed</small>
                  </div>

                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={editData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter your phone number"
                      pattern="[0-9]{10}"
                      maxLength="10"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Address</label>
                    <textarea
                      name="address"
                      value={editData.address}
                      onChange={handleInputChange}
                      placeholder="Enter your full address"
                      rows="3"
                    />
                  </div>

                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      value={editData.city}
                      onChange={handleInputChange}
                      placeholder="Enter your city"
                    />
                  </div>

                  <div className="form-group">
                    <label>State</label>
                    <input
                      type="text"
                      name="state"
                      value={editData.state}
                      onChange={handleInputChange}
                      placeholder="Enter your state"
                    />
                  </div>

                  <div className="form-group">
                    <label>PIN Code</label>
                    <input
                      type="text"
                      name="pincode"
                      value={editData.pincode}
                      onChange={handleInputChange}
                      placeholder="Enter PIN code"
                      pattern="[0-9]{6}"
                      maxLength="6"
                    />
                  </div>
                </div>

                <div className="profile-actions">
                  <button
                    className="save-btn"
                    onClick={handleSave}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : '💾 Save Changes'}
                  </button>
                  <button
                    className="cancel-btn"
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    ❌ Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default MyProfile;