import api from './api';

export const sendChatMessage = async (message, conversationHistory) => {
  const { data } = await api.post('/chat', { message, conversationHistory });
  return data;
};