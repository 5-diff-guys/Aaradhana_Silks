import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/UserProfileDropdown.css';

const UserProfileDropdown = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleMenuClick = (action) => {
    setIsOpen(false);
    
    switch(action) {
      case 'wishlist':
        navigate('/wishlist');
        break;
      case 'profile':
        navigate('/my-profile');
        break;
      case 'orders':
        navigate('/my-orders');
        break;
      case 'whatsapp-order':
        navigate('/whatsapp-cart'); // ✅ Add WhatsApp cart option
        break;
      case 'logout':
        onLogout();
        break;
      default:
        break;
    }
  };

  const getUserInitial = () => {
    if (user?.name) {
      return user.name.charAt(0).toUpperCase();
    }
    return user?.email?.charAt(0).toUpperCase() || 'U';
  };

  return (
    <div className="user-profile-dropdown" ref={dropdownRef}>
      <button
        className="profile-btn"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="profile-avatar">
          {getUserInitial()}
        </div>
        <span className="profile-name">
          {user?.name || user?.email?.split('@')[0] || 'User'}
        </span>
        <span className={`arrow ${isOpen ? 'open' : ''}`}>▼</span>
      </button>

      {isOpen && (
        <div className="dropdown-menu">
          <div className="user-info">
            <div className="user-avatar">
              {getUserInitial()}
            </div>
            <div>
              <div className="user-name">{user?.name || 'User'}</div>
              <div className="user-email">{user?.email || 'email@example.com'}</div>
            </div>
          </div>
          
          <hr className="divider" />
          
          <button
            className="menu-item"
            onClick={() => handleMenuClick('profile')}
          >
            👤 My Profile
          </button>
          
          <button
            className="menu-item"
            onClick={() => handleMenuClick('orders')}
          >
            📦 My Orders
          </button>

          <button
            className="menu-item"
            onClick={() => handleMenuClick('whatsapp-order')}
          >
            📱 WhatsApp Order
          </button>
          <hr className="divider" />
          
          {/* ✅ Wishlist at the top */}
          <button
            className="menu-item"
            onClick={() => handleMenuClick('wishlist')}
          >
            ❤️ Wishlist
          </button>
          
          <hr className="divider" />
          
          <button
            className="menu-item logout"
            onClick={() => handleMenuClick('logout')}
          >
            🚪 LOGOUT
          </button>
        </div>
      )}
    </div>
  );
};

export default UserProfileDropdown;