// This configuration file points your React app to the deployed backend URL.
// When running locally, Vite will inject the URL from the .env file.
// In production (e.g. Vercel, Netlify, Render), you must add VITE_BACKEND_URL to your deployment environment variables.

export const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// Example utility function for future API calls
export const fetchAPI = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};
