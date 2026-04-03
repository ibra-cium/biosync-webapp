import axios from 'axios';

// Vite looks at VITE_API_URL or defaults to fastapi port
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`; // Send JWT as Bearer token
    }
    return config;
});

export const loginUser = async (username, password) => {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);

    const response = await api.post('/token', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    if (response.data.access_token) {
        localStorage.setItem('token', response.data.access_token);
    }
    return response.data;
};

export const registerUser = async (username, password) => {
    const response = await api.post('/register', { username, password });
    return response.data;
};

export const logoutUser = () => {
    localStorage.removeItem('token');
};

export const getHealthData = async () => {
    const response = await api.get('/health');
    return response.data;
};

export const postHealthData = async (data) => {
    const response = await api.post('/health', data);
    return response.data;
};

export const getWeeklyGraph = async () => {
    const response = await api.get('/api/graphs/weekly');
    return response.data;
};

export const getMonthlyGraph = async () => {
    const response = await api.get('/api/graphs/monthly');
    return response.data;
};

export const getYearlyGraph = async () => {
    const response = await api.get('/api/graphs/yearly');
    return response.data;
};

export const getAiAnalysis = async () => {
    const response = await api.get('/api/ai/analysis');
    return response.data;
};

export const getPrescription = async () => {
    const response = await api.get('/prescription/latest');
    return response.data;
};

export const updateProfile = async (profileData) => {
    const response = await api.put('/user/profile', profileData);
    return response.data;
};

export default api;
