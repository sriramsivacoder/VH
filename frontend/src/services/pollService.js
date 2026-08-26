import api from './api';

export const createPoll = (sessionId, pollData) => {
  return api.post(`/api/sessions/${sessionId}/polls`, pollData);
};

export const getSessionPolls = (sessionId) => {
  return api.get(`/api/sessions/${sessionId}/polls`);
};

export const votePoll = (pollId, optionId) => {
  return api.post(`/api/polls/${pollId}/vote`, { optionId });
};

export const getPollResults = (pollId) => {
  return api.get(`/api/polls/${pollId}/results`);
};

export const closePoll = (pollId) => {
  return api.patch(`/api/polls/${pollId}/close`);
};
