import api from './axiosInstance';

export const accountApi = {
    createAccount: async (type, username = null) => {
        const url = username 
            ? `/accounts?type=${type}&username=${username}`
            : `/accounts?type=${type}`;
        const response = await api.post(url);
        return response.data;
    },

    getAccount: async (accountNumber) => {
        const response = await api.get(`/accounts/${accountNumber}`);
        return response.data;
    },

    getAccountsByUsername: async (username) => {
        const response = await api.get(`/accounts/user/${username}`);
        return response.data;
    },

    credit: async (accountNumber, amount) => {
        const response = await api.post(`/accounts/${accountNumber}/credit?amount=${amount}`);
        return response.data;
    },

    debit: async (accountNumber, amount) => {
        const response = await api.post(`/accounts/${accountNumber}/debit?amount=${amount}`);
        return response.data;
    },

    deleteAccount: async (accountNumber) => {
        const response = await api.delete(`/accounts/${accountNumber}`);
        return response.data;
    },

    updateStatus: async (accountNumber, status) => {
        const response = await api.post(`/accounts/${accountNumber}/status?status=${status}`);
        return response.data;
    }
};
