export const API_CONFIG = {
    // In production, the backend serves the frontend so we use same-origin (empty string).
    // In development, point to the backend dev server.
    BASE_URL: process.env.REACT_APP_API_URL || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:8080')
};