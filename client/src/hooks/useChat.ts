import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { setSessionId, addMessage, sendMessageStart, sendMessageSuccess, sendMessageFailure } from '../store/chatSlice';
import { chatService } from '../services/chat.service';
import toast from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';

export const useChat = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { messages, currentSessionId, isLoading } = useSelector((state: RootState) => state.chat);

  const sendMessage = async (text: string) => {
    dispatch(sendMessageStart());
    const sessionId = currentSessionId || uuidv4();

    try {
      const response = await chatService.sendMessage(sessionId, text);
      const data = response.data.data;

      if (!currentSessionId) {
        dispatch(setSessionId(data.sessionId));
      }

      const userMessage = { id: uuidv4(), userId: '', sessionId: data.sessionId, role: 'user' as const, content: data.userMessage, crisisFlag: 0, createdAt: new Date().toISOString() };
      const aiMessage = { id: uuidv4(), userId: '', sessionId: data.sessionId, role: 'assistant' as const, content: data.aiResponse, crisisFlag: data.crisisFlag, createdAt: new Date().toISOString() };

      dispatch(
        sendMessageSuccess({
          userMessage,
          aiMessage,
          crisisFlag: data.crisisFlag,
          emergency: data.emergency,
        })
      );

      if (data.emergency) {
        toast.error('Emergency detected! Please call for help.');
      } else if (data.crisisFlag >= 2) {
        toast.error('Crisis detected. Please reach out to someone you trust.');
      }

      return data;
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Failed to send message';
      dispatch(sendMessageFailure(message));
      toast.error(message);
      throw error;
    }
  };

  const loadSessionHistory = async (sessionId: string) => {
    try {
      const response = await chatService.getChatHistory(sessionId);
      const messages = response.data.data;

      dispatch(setSessionId(sessionId));
      // Load messages into chat
      for (const msg of messages) {
        dispatch(
          addMessage({
            id: msg.id,
            userId: '',
            sessionId,
            role: msg.role,
            content: msg.content,
            crisisFlag: msg.crisis_flag,
            createdAt: msg.created_at,
          })
        );
      }
    } catch (error: any) {
      toast.error('Failed to load chat history');
      throw error;
    }
  };

  return {
    messages,
    currentSessionId,
    isLoading,
    sendMessage,
    loadSessionHistory,
  };
};

export default useChat;
