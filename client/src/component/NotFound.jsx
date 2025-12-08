import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './nav';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <div className="not-found-container">
        <div className="not-found-content">
          <div className="error-code">404</div>
          <h1>Oops! Page Not Found</h1>
          <p>The page you're looking for doesn't exist or has been moved.</p>
          <div className="action-buttons">
            <button onClick={() => navigate('/home')} className="home-btn">
              🏠 Go Home
            </button>
            <button onClick={() => navigate(-1)} className="back-btn">
              ← Go Back
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;