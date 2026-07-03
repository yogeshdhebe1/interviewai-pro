import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const api = axios.create({ baseURL: API_BASE });

export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/api/resume/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
};

export const getResume = (resumeId) => api.get(`/api/resume/${resumeId}`);
export const startInterview = (resumeId) => api.post(`/api/interview/start/${resumeId}`);
export const getSession = (sessionId) => api.get(`/api/interview/session/${sessionId}`);
export const completeInterview = (sessionId) => api.post(`/api/interview/complete/${sessionId}`);

export const submitAnswer = (sessionId, questionId, audioBlob) => {
  const formData = new FormData();
  formData.append("audio", audioBlob, "answer.webm");
  return api.post(`/api/evaluation/answer/${sessionId}/${questionId}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
};

export const generateReport = (sessionId) => api.post(`/api/report/generate/${sessionId}`);
export const getReport = (sessionId) => api.get(`/api/report/${sessionId}`);

export default api;
