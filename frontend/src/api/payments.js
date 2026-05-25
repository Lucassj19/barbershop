import api from './axios';

export const getPayments = (params) => api.get('/payments', { params });
export const createPayment = (data) => api.post('/payments', data);
export const getPaymentsByAppointment = (appointmentId) => api.get(`/payments/appointment/${appointmentId}`);
