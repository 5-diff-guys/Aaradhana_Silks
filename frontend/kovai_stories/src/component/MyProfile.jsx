import React, { useState, useEffect } from 'react';
import Navbar from './nav';

const MyProfile = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  if (!user) {
    return (
      <>
        <Navbar />
        <div style={{ padding: '80px 20px 20px', textAlign: 'center' }}>
          <h2>Please login to view profile</h2>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div style={{ padding: '80px 20px 20px', maxWidth: '600px', margin: '0 auto' }}>
        <h2>My Profile</h2>
        <div style={{ 
          background: '#f8f9fa', 
          padding: '20px', 
          borderRadius: '8px',
          marginTop: '20px'
        }}>
          <p><strong>Name:</strong> {user.name || 'Not provided'}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Phone:</strong> {user.phone || 'Not provided'}</p>
        </div>
      </div>
    </>
  );
};

export default MyProfile;