// Token utility functions
export const isTokenExpired = (token) => {
  if (!token) return true;
  
  try {
    // JWT tokens have 3 parts separated by dots
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    
    // Decode the payload (middle part)
    const payload = JSON.parse(atob(parts[1]));
    
    // Check if token has expired (exp is in seconds, Date.now() is in milliseconds)
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true;
  }
};

export const getTokenExpirationTime = (token) => {
  if (!token) return null;
  
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = JSON.parse(atob(parts[1]));
    return new Date(payload.exp * 1000); // Convert seconds to milliseconds
  } catch (error) {
    console.error('Error getting token expiration:', error);
    return null;
  }
};

export const logTokenInfo = (token) => {
  if (!token) {
    console.log('No token provided');
    return;
  }
  
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      console.log('Invalid token format');
      return;
    }
    
    const payload = JSON.parse(atob(parts[1]));
    const expirationDate = new Date(payload.exp * 1000);
    const currentDate = new Date();
    const timeUntilExpiry = expirationDate.getTime() - currentDate.getTime();
    
    console.log('Token Info:', {
      isExpired: isTokenExpired(token),
      expirationDate: expirationDate.toLocaleString(),
      currentDate: currentDate.toLocaleString(),
      timeUntilExpiry: `${Math.round(timeUntilExpiry / 1000 / 60)} minutes`,
      timeUntilExpiryHours: `${Math.round(timeUntilExpiry / 1000 / 60 / 60)} hours`,
      userId: payload.sub,
      email: payload.email
    });
  } catch (error) {
    console.error('Error logging token info:', error);
  }
};

// Check if token will expire soon (within 1 hour)
export const isTokenExpiringSoon = (token) => {
  if (!token) return true;
  
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    
    const payload = JSON.parse(atob(parts[1]));
    const currentTime = Date.now() / 1000;
    const timeUntilExpiry = payload.exp - currentTime;
    
    // Return true if token expires within 1 hour (3600 seconds)
    return timeUntilExpiry < 3600;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true;
  }
};