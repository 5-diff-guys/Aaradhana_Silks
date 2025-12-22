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

    switch (action) {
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
            <svg className="menu-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C9.38 2 7.25 4.13 7.25 6.75C7.25 9.32 9.26 11.4 11.88 11.49C11.96 11.48 12.04 11.48 12.1 11.49C12.12 11.49 12.13 11.49 12.15 11.49C12.16 11.49 12.16 11.49 12.17 11.49C14.73 11.4 16.74 9.32 16.75 6.75C16.75 4.13 14.62 2 12 2Z" fill="currentColor" />
              <path d="M17.08 14.15C14.29 12.29 9.74 12.29 6.93 14.15C5.66 15 4.96 16.15 4.96 17.38C4.96 18.61 5.66 19.75 6.92 20.59C8.32 21.53 10.16 22 12 22C13.84 22 15.68 21.53 17.08 20.59C18.34 19.74 19.04 18.6 19.04 17.36C19.03 16.13 18.34 14.99 17.08 14.15Z" fill="currentColor" />
            </svg>
            My Profile
          </button>

          <button
            className="menu-item"
            onClick={() => handleMenuClick('orders')}
          >
            <svg className="menu-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3.17 7.44L12 12.55L20.77 7.46" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12 21.61V12.54" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9.93 2.48L4.59 5.44C3.38 6.11 2.39 7.79 2.39 9.17V14.82C2.39 16.2 3.38 17.88 4.59 18.55L9.93 21.52C11.07 22.15 12.94 22.15 14.08 21.52L19.42 18.55C20.63 17.88 21.62 16.2 21.62 14.82V9.17C21.62 7.79 20.63 6.11 19.42 5.44L14.08 2.47C12.93 1.84 11.07 1.84 9.93 2.48Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            My Orders
          </button>

          <button
            className="menu-item"
            onClick={() => handleMenuClick('whatsapp-order')}
          >
            <svg className="menu-icon whatsapp-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12C2 13.89 2.525 15.66 3.438 17.168L2.546 20.2C2.49478 20.3741 2.49141 20.5587 2.53624 20.7346C2.58107 20.9104 2.67245 21.0709 2.80076 21.1992C2.92907 21.3276 3.08958 21.4189 3.26542 21.4638C3.44125 21.5086 3.62592 21.5052 3.8 21.454L6.832 20.562C8.33997 21.475 10.11 22 12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2ZM9.738 14.263C11.761 16.285 13.692 16.552 14.374 16.577C15.411 16.615 16.421 15.823 16.814 14.904C16.8636 14.7896 16.8816 14.6641 16.866 14.5406C16.8503 14.4172 16.8016 14.3003 16.725 14.202L15.213 12.285C15.1429 12.1952 15.0501 12.1249 14.9441 12.0812C14.838 12.0375 14.7226 12.0219 14.609 12.036C14.3828 12.0629 14.1624 12.1289 13.957 12.231L13.449 12.502C13.3673 12.5455 13.2753 12.5665 13.1829 12.5628C13.0906 12.5592 13.0006 12.531 12.9224 12.481C12.3084 12.111 11.8894 11.692 11.5194 11.078C11.4694 10.9998 11.4412 10.9098 11.4375 10.8175C11.4339 10.7251 11.4549 10.6331 11.4984 10.551L11.7694 10.043C11.8714 9.83759 11.9374 9.61724 11.9644 9.391C11.9785 9.27738 11.9629 9.16199 11.9192 9.05594C11.8755 8.94989 11.8052 8.85705 11.7154 8.787L9.79837 7.275C9.69997 7.19844 9.58313 7.14968 9.45966 7.13404C9.33618 7.11841 9.21073 7.13646 9.09637 7.186C8.17737 7.579 7.38537 8.59 7.42337 9.627C7.44837 10.308 7.71537 12.239 9.73737 14.262L9.738 14.263Z" fill="currentColor" />
            </svg>
            WhatsApp Order
          </button>
          <hr className="divider" />

          {/* ✅ Wishlist at the top */}
          <button
            className="menu-item"
            onClick={() => handleMenuClick('wishlist')}
          >
            <svg className="menu-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.62 20.81C12.28 20.93 11.72 20.93 11.38 20.81C8.48 19.82 2 15.69 2 8.69C2 5.6 4.49 3.1 7.56 3.1C9.38 3.1 10.99 3.98 12 5.34C13.01 3.98 14.63 3.1 16.44 3.1C19.51 3.1 22 5.6 22 8.69C22 15.69 15.52 19.82 12.62 20.81Z" fill="currentColor" />
            </svg>
            Wishlist
          </button>

          <hr className="divider" />

          <button
            className="menu-item logout"
            onClick={() => handleMenuClick('logout')}
          >
            <svg className="menu-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8.9 7.56C9.21 3.96 11.06 2.49 15.11 2.49H15.24C19.71 2.49 21.5 4.28 21.5 8.75V15.27C21.5 19.74 19.71 21.53 15.24 21.53H15.11C11.09 21.53 9.24 20.08 8.91 16.54" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M15 12H3.62" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5.85 8.65L2.5 12L5.85 15.35" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            LOGOUT
          </button>
        </div>
      )}
    </div>
  );
};

export default UserProfileDropdown;