// src/shared/api/api.ts
import axios from 'axios';

const api = axios.create({
	baseURL: process.env.API_URL || 'http://localhost:4000/api',
	withCredentials: true,
});

export default api;
