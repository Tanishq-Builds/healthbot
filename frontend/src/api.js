import axios from 'axios';

// In production (Vercel), REACT_APP_API_URL is set to the Render backend URL.
// In development, it falls back to localhost:5000.
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
});

export default API;
