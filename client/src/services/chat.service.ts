import { api } from './api';

export const chatService = {
  sendMessage: (message: string, sessionId: string) =>
    api.post<any>('/chat/message', { message, sessionId }),
  getChatHistory: (sessionId: string) =>
    api.get<any>(`/chat/history/${sessionId}`),
  getSessions: () =>
    api.get<any>('/chat/sessions'),
  deleteSession: (sessionId: string) =>
    api.delete<any>(`/chat/session/${sessionId}`),
};
