import api from './axios';

export const getBarbers = () => api.get('/barbers');
export const getBarber = (id) => api.get(`/barbers/${id}`);
export const createBarber = (data) => api.post('/barbers', data);
export const updateBarber = (id, data) => api.put(`/barbers/${id}`, data);
export const deleteBarber = (id) => api.delete(`/barbers/${id}`);
