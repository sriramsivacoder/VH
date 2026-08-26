import api from './api';

export const submitQuestion = (sessionId, questionData) => {
  return api.post(`/api/sessions/${sessionId}/questions`, questionData);
};

export const getSessionQuestions = (sessionId) => {
  return api.get(`/api/sessions/${sessionId}/questions`);
};

export const answerQuestion = (questionId) => {
  return api.patch(`/api/questions/${questionId}/answer`);
};

export const hideQuestion = (questionId) => {
  return api.patch(`/api/questions/${questionId}/hide`);
};
