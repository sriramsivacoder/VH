import api from './api';

export const getEvents = () => api.get('/api/events');

export const getEventById = (id) => api.get(`/api/events/${id}`);

export const getMyEvents = () => api.get('/api/events/my');

export const createEvent = (data) => api.post('/api/events', data);

export const updateEvent = (id, data) => api.put(`/api/events/${id}`, data);

export const deleteEvent = (id) => api.delete(`/api/events/${id}`);

export const publishEvent = (id) => api.post(`/api/events/${id}/publish`);
