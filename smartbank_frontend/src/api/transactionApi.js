import api from './axiosInstance';

export const transactionApi = {
    transfer: async (fromAccount, toAccount, amount) => {
        const response = await api.post(`/transactions/transfer?from=${fromAccount}&to=${toAccount}&amount=${amount}`);
        return response.data;
    },

    deposit: async (accountNumber, amount) => {
        const response = await api.post(`/transactions/deposit?accountNumber=${accountNumber}&amount=${amount}`);
        return response.data;
    },

    withdraw: async (accountNumber, amount) => {
        const response = await api.post(`/transactions/withdraw?accountNumber=${accountNumber}&amount=${amount}`);
        return response.data;
    },

    history: async (accountNumber) => {
        const response = await api.get(`/transactions/${accountNumber}`);
        return response.data;
    }
};
