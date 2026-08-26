import api from './api';

export const getAttendees = () => {
  return api.get('/api/networking/attendees');
};

export const sendConnectionRequest = (data) => {
  return api.post('/api/networking/connect', data);
};

export const getMyConnections = () => {
  return api.get('/api/networking/connections');
};

export const getPendingRequests = () => {
  return api.get('/api/networking/requests');
};

export const acceptConnection = (id) => {
  return api.patch(`/api/networking/connections/${id}/accept`);
};

export const declineConnection = (id) => {
  return api.patch(`/api/networking/connections/${id}/decline`);
};
