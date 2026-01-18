import axios from 'axios';

const api = axios.create({
	baseURL: process.env.API_URL || 'https://inkari.onrender.com/api',
	withCredentials: true,
});

export default api;
