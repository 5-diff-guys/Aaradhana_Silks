import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/auth.css";
import API_BASE_URL from '../config/api';
import { FiEye, FiEyeOff, FiUser, FiMail, FiLock, FiArrowLeft } from 'react-icons/fi';
import GoogleLoginButton from './GoogleLoginButton';

function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [emailForVerification, setEmailForVerification] = useState("");
  
  const navigate = useNavigate();
  const { setUser } = useCart();
  const location = useLocation();

  useEffect(() => {
    // Check for redirect messages
    if (location.state?.message) {
      setAuthError(location.state.message);
    }
  }, [location]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
    
    // Clear auth error when user types
    if (authError) setAuthError("");
  };

  const verifyEmail = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/users/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailForVerification, code: verificationCode })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Verification failed');
      // Auto-login after verification
      setPendingVerification(false);
      setAuthError('Email verified. Please sign in.');
    } catch (e) {
      setAuthError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resendVerification = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/users/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailForVerification })
      });
      alert('Verification code resent if email exists.');
    } catch {}
  };
  
  const validateForm = () => {
    const newErrors = {};
    
    if (isSignUp) {
      if (!formData.name.trim()) {
        newErrors.name = "Name is required";
      }
      
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }
    
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }
    
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setAuthError("");
    
    try {
      if (isSignUp) {
        await handleSignup();
      } else {
        await handleSignin();
      }
    } catch (err) {
      console.error("Authentication error:", err);
      setAuthError(err.message || "An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async () => {
    const res = await fetch(`${API_BASE_URL}/api/users/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        name: formData.name, 
        email: formData.email, 
        password: formData.password, 
        cart: [] 
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.message || "Signup failed");
    }
    const data = await res.json();
    // New flow: show verification step
    setPendingVerification(true);
    setEmailForVerification(data.email || formData.email);
  };

  const handleSignin = async () => {
    const res = await fetch(`${API_BASE_URL}/api/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        email: formData.email, 
        password: formData.password 
      }),
    });

    if (!res.ok) {
      throw new Error("Invalid email or password");
    }

    const { user, token } = await res.json();
    await handleAuthSuccess(user, token);
  };
  
  const handleAuthSuccess = async (user, token) => {
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("token", token);
    setUser(user);

    // Fetch user's cart
    try {
      const cartRes = await fetch(`${API_BASE_URL}/api/users/${user.id}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (cartRes.ok) {
        const dbUser = await cartRes.json();
        localStorage.setItem("cart", JSON.stringify(dbUser.cart || []));
      }
    } catch (err) {
      console.error("Error fetching user cart:", err);
    }

    // Redirect to the intended page or home
    const from = location.state?.from?.pathname || '/home';
    navigate(from, { replace: true });
  };

  const handleGoogleSuccess = async (user, token) => {
    try {
      await handleAuthSuccess(user, token);
    } catch (e) {
      console.error('Post Google login handling failed', e);
    }
  };
  
  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const toggleConfirmPasswordVisibility = () => setShowConfirmPassword(!showConfirmPassword);
  
  const switchAuthMode = () => {
    setIsSignUp(!isSignUp);
    setErrors({});
    setAuthError("");
  };

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="auth-form">
      <div className="logo">
        <h1>{isSignUp ? 'Create Account' : 'Welcome Back'}</h1>
        <p>{isSignUp ? 'Sign up to get started' : 'Sign in to your account'}</p>
      </div>

      {authError && (
        <div className="error-message" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          {authError}
        </div>
      )}

      {isSignUp && (
        <div className="form-group">
          <label htmlFor="name">Full Name</label>
          <div className="input-with-icon">
            <FiUser className="input-icon" />
            <input
              id="name"
              name="name"
              type="text"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              className={errors.name ? 'error' : ''}
              autoComplete="name"
            />
          </div>
          {errors.name && <div className="error-message">{errors.name}</div>}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="email">Email Address</label>
        <div className="input-with-icon">
          <FiMail className="input-icon" />
          <input
            id="email"
            name="email"
            type="email"
            placeholder="your@email.com"
            value={formData.email}
            onChange={handleChange}
            className={errors.email ? 'error' : ''}
            autoComplete="email"
          />
        </div>
        {errors.email && <div className="error-message">{errors.email}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="password">Password</label>
        <div className="password-input-container">
          <div className="input-with-icon">
            <FiLock className="input-icon" />
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'error' : ''}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
            />
          </div>
          <button 
            type="button" 
            className="toggle-password" 
            onClick={togglePasswordVisibility}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
        {errors.password && <div className="error-message">{errors.password}</div>}
      </div>

      {isSignUp && (
        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <div className="password-input-container">
            <div className="input-with-icon">
              <FiLock className="input-icon" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={errors.confirmPassword ? 'error' : ''}
                autoComplete="new-password"
              />
            </div>
            <button 
              type="button" 
              className="toggle-password" 
              onClick={toggleConfirmPasswordVisibility}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            >
              {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.confirmPassword && (
            <div className="error-message">{errors.confirmPassword}</div>
          )}
        </div>
      )}

      {!isSignUp && (
        <div className="form-footer">
          <Link to="/forgot-password" className="forgot-password">
            Forgot your password?
          </Link>
        </div>
      )}

      <button 
        type="submit" 
        className={`auth-submit-btn ${isLoading ? 'loading' : ''}`}
        disabled={isLoading}
      >
        {isLoading ? 'Processing...' : isSignUp ? 'Create Account' : 'Sign In'}
      </button>

      <div className="form-switch">
        {isSignUp ? (
          <span>Already have an account?{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); switchAuthMode(); }} className="text-link">
              Sign In
            </a>
          </span>
        ) : (
          <span>Don't have an account?{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); switchAuthMode(); }} className="text-link">
              Sign Up
            </a>
          </span>
        )}
      </div>
    </form>
  );

  // Forgot password page
  if (location.pathname === '/forgot-password') {
    return (
      <div className="auth-container">
        <div className="auth-grid">
          <div className="auth-illustration">
            <div className="illustration-content">
              <h2>Forgot Password</h2>
              <p>Enter your email to receive a reset link.</p>
              <button 
                type="button" 
                className="ghost"
                onClick={() => navigate('/login')}
              >
                <FiArrowLeft style={{ marginRight: '8px' }} />
                Back to Login
              </button>
            </div>
          </div>
          <div className="auth-form-container">
            <form className="auth-form" onSubmit={async (e) => {
              e.preventDefault();
              setIsLoading(true);
              setAuthError("");
              try {
                const res = await fetch(`${API_BASE_URL}/api/users/forgot-password`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email: formData.email })
                });
                await res.json();
                alert('If the email exists, a reset link has been sent.');
                navigate('/login');
              } catch (e) {
                setAuthError('Failed to send reset link');
              } finally {
                setIsLoading(false);
              }
            }}>
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="input-with-icon">
                  <FiMail className="input-icon" />
                  <input id="email" name="email" type="email" placeholder="your@email.com" value={formData.email} onChange={handleChange} />
                </div>
              </div>
              <button type="submit" className={`auth-submit-btn ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                {isLoading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-grid">
        <div className="auth-illustration">
          <div className="illustration-content">
            <h2>Welcome to Kovai Stories</h2>
            <p>
              {isSignUp 
                ? 'Join our community and discover amazing products.'
                : 'Sign in to access your personalized shopping experience.'}
            </p>
            <img 
              src="/images/auth-illustration.svg" 
              alt="Authentication" 
              className="illustration-img"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <button 
              type="button" 
              className="ghost"
              onClick={() => navigate('/')}
            >
              <FiArrowLeft style={{ marginRight: '8px' }} />
              Back to Home
            </button>
          </div>
        </div>
        
        <div className="auth-form-container">
          {renderForm()}

          {pendingVerification && (
            <div className="modal-overlay">
              <div className="modal">
                <div className="modal-header">
                  <h3>Email Verification</h3>
                  <button
                    type="button"
                    className="modal-close"
                    aria-label="Close"
                    onClick={() => setPendingVerification(false)}
                  >
                    ×
                  </button>
                </div>
                <div className="modal-body">
                  <p>Enter the 6-digit code sent to <strong>{emailForVerification}</strong></p>
                  <div className="form-group">
                    <label htmlFor="code">Verification Code</label>
                    <input
                      id="code"
                      name="code"
                      type="text"
                      placeholder="123456"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ''))}
                      maxLength={6}
                      autoFocus
                    />
                  </div>
                  {authError && (
                    <div className="error-message" style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
                      {authError}
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className={`auth-submit-btn ${isLoading ? 'loading' : ''}`}
                    onClick={verifyEmail}
                    disabled={isLoading || verificationCode.length !== 6}
                  >
                    Verify Email
                  </button>
                  <button
                    type="button"
                    className="modal-text-btn"
                    onClick={resendVerification}
                  >
                    Resend Code
                  </button>
                  <button
                    type="button"
                    className="modal-text-btn"
                    onClick={() => setPendingVerification(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
          
          <div className="social-login">
            <div className="divider">
              <span>OR CONTINUE WITH</span>
            </div>
            
            <div className="social-buttons">
              <div className="social-btn" style={{ background: 'transparent' }}>
                <GoogleLoginButton onAuth={handleGoogleSuccess} />
              </div>
              
              <button type="button" className="social-btn">
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22 12.07c0-5.52-4.48-10-10-10s-10 4.48-10 10c0 4.54 3.02 8.4 7.2 9.7.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.3-3.4-1.3-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.4-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.7 0 0 .8-.3 2.7 1 .8-.2 1.6-.3 2.4-.3s1.6.1 2.4.3c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.5.1 2.7.6.7 1 1.6 1 2.7 0 3.8-2.3 4.7-4.6 4.9.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5 4.18-1.3 7.2-5.16 7.2-9.7z"/>
                </svg>
                GitHub
              </button>
            </div>
            
            <p className="terms-text">
              By {isSignUp ? 'signing up' : 'signing in'}, you agree to our 
              <a href="/terms" target="_blank" rel="noopener noreferrer"> Terms of Service </a> 
              and 
              <a href="/privacy" target="_blank" rel="noopener noreferrer"> Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
