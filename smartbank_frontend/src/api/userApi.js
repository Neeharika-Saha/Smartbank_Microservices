import api from './axiosInstance';

export const userApi = {
    getProfile: async (username) => {
        const response = await api.get(`/users/${username}`);
        return response.data;
    },

    createProfile: async (profileData) => {
        const response = await api.post(`/users`, profileData);
        return response.data;
    },

    updateProfile: async (username, profileData) => {
        const response = await api.put(`/users/${username}`, profileData);
        return response.data;
    },

    getNotifications: async () => {
        const response = await api.get('/users/notifications');
        return response.data;
    },

    submitSupportRequest: async (supportData) => {
        const response = await api.post('/users/support', supportData);
        return response.data;
    }
};
