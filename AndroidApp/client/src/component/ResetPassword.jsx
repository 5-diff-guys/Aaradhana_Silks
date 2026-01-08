import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../config/api';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!token) { setError('Missing reset token'); return; }
    if (!password || password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Reset failed');
      setSuccess('Password reset successful. Redirecting to login...');
      setTimeout(()=> navigate('/login'), 1500);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-grid">
        <div className="auth-form-container" style={{ width: '100%' }}>
          <form className="auth-form" onSubmit={onSubmit}>
            <div className="logo"><h1>Reset Password</h1></div>
            {error && <div className="error-message" style={{ marginBottom: '1rem' }}>{error}</div>}
            {success && <div className="success-message" style={{ marginBottom: '1rem', color: 'green' }}>{success}</div>}
            <div className="form-group">
              <label htmlFor="password">New Password</label>
              <input id="password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input id="confirmPassword" type="password" value={confirmPassword} onChange={(e)=>setConfirmPassword(e.target.value)} />
            </div>
            <button type="submit" className="auth-submit-btn">Set New Password</button>
          </form>
        </div>
      </div>
    </div>
  );
}
