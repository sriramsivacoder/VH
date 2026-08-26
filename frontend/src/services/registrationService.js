import api from './api';

export const registerForEvent = (eventId) => api.post(`/api/events/${eventId}/register`);

export const cancelRegistration = (eventId) => api.delete(`/api/events/${eventId}/register`);

export const getMyRegistrations = () => api.get('/api/users/me/registrations');

export const getEventRegistrations = (eventId) => api.get(`/api/events/${eventId}/registrations`);
