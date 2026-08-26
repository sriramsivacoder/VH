import api from './api';

export const getEventAnalytics = (eventId) => {
  return api.get(`/api/events/${eventId}/analytics`);
};

export const getSessionAnalytics = (sessionId) => {
  return api.get(`/api/sessions/${sessionId}/analytics`);
};

export const getMyAnalytics = () => {
  return api.get('/api/analytics/me');
};

export const getAdminAnalytics = () => {
  return api.get('/api/admin/analytics');
};

export const recordEngagement = (data) => {
  return api.post('/api/analytics/record', data);
};
