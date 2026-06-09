import api from './axiosInstance';

export const authApi = {
    login: async (credentials) => {
        // API gateway endpoint expects username/password
        const response = await api.post('/auth/login', credentials);
        return response.data; // returns JWT token directly as string, handle in context
    },

    register: async (credentials) => {
        const response = await api.post('/auth/register', credentials);
        return response.data;
    },

    requestOtp: async (username) => {
        const response = await api.post(`/auth/forgot-password/request?username=${username}`);
        return response.data;
    },

    resetPassword: async (resetData) => {
        const response = await api.post('/auth/forgot-password/reset', resetData);
        return response.data;
    }
};
