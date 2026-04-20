import axios from 'axios';

// In production (backend serves frontend), use same-origin (empty string).
// In development, point to the backend dev server.
const API_BASE = process.env.REACT_APP_API_URL || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000');

const axiosInstance = axios.create({
	baseURL: API_BASE,
	withCredentials: true,
	headers: {
		'Content-Type': 'application/json',
		Accept: 'application/json'
	},
	timeout: 15000
});

export default axiosInstance;