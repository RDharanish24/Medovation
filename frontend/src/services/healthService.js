import api from './api';

export const submitHealth = async (healthData) => {
  const { data } = await api.post('/health', healthData);
  return data;
};

export const getHealthHistory = async () => {
  const { data } = await api.get('/health/history');
  return data;
};