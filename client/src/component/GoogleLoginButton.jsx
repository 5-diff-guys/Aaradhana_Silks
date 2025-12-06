import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import API_BASE_URL from '../config/api';

export default function GoogleLoginButton({ onAuth }) {
  const handleSuccess = async (credentialResponse) => {
    try {
      const { credential } = credentialResponse;
      const { data } = await axios.post(`${API_BASE_URL}/api/auth/google`, { credential });
      // Expecting { user, token }
      if (data?.token && data?.user) {
        onAuth?.(data.user, data.token);
      } else {
        alert('Login failed: invalid server response');
      }
    } catch (err) {
      console.error('Google login error', err);
      alert('Google Sign-In failed');
    }
  };

  const handleError = () => {
    alert('Google Sign-In initialization failed');
  };

  return (
    <GoogleLogin onSuccess={handleSuccess} onError={handleError} />
  );
}
