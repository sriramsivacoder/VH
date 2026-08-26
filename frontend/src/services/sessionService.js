import api from './api';

export const getEventSessions = (eventId) => api.get(`/api/events/${eventId}/sessions`);

export const getSessionById = (sessionId) => api.get(`/api/sessions/${sessionId}`);

export const createSession = (eventId, data) => api.post(`/api/events/${eventId}/sessions`, data);

export const updateSession = (sessionId, data) => api.put(`/api/sessions/${sessionId}`, data);

export const deleteSession = (sessionId) => api.delete(`/api/sessions/${sessionId}`);

export const updateSessionStatus = (sessionId, status) => api.patch(`/api/sessions/${sessionId}/status`, { status });
