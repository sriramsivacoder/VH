import api from './api';

export const getProfile = () => api.get('/api/users/me');

export const updateProfile = (data) => api.put('/api/users/me', data);

export const getAllUsers = () => api.get('/api/admin/users');

export const getUserById = (id) => api.get(`/api/admin/users/${id}`);

export const changeUserRole = (id, role) => api.put(`/api/admin/users/${id}/role`, { role });

export const deleteUser = (id) => api.delete(`/api/admin/users/${id}`);
