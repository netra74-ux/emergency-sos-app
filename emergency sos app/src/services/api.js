// Use a relative path for production or the full URL for local development
export const API_URL = (typeof window !== 'undefined' && window.location.hostname === 'localhost')
  ? 'http://localhost:5000/api' 
  : 'https://emergency-sos-app-qle6.vercel.app/api'; 
