import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatMessage } from '../types';

interface ChatState {
  messages: ChatMessage[];
  sessionId: string | null;
  currentSessionId: string | null;
  loading: boolean;
  isLoading: boolean;
  error: string | null;
  crisisFlag: number;
  emergencyDetected: boolean;
}

const initialState: ChatState = {
  messages: [],
  sessionId: null,
  currentSessionId: null,
  loading: false,
  isLoading: false,
  error: null,
  crisisFlag: 0,
  emergencyDetected: false,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setSessionId: (state, action: PayloadAction<string>) => {
      state.sessionId = action.payload;
      state.currentSessionId = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
      state.isLoading = action.payload;
    },
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },
    addMessages: (state, action: PayloadAction<ChatMessage[]>) => {
      state.messages = action.payload;
    },
    clearChat: (state) => {
      state.messages = [];
      state.sessionId = null;
      state.currentSessionId = null;
      state.crisisFlag = 0;
      state.emergencyDetected = false;
    },
    setCrisisFlag: (state, action: PayloadAction<number>) => {
      state.crisisFlag = action.payload;
    },
    setEmergencyDetected: (state, action: PayloadAction<boolean>) => {
      state.emergencyDetected = action.payload;
    },
    sendMessageStart: (state) => {
      state.isLoading = true;
      state.loading = true;
      state.error = null;
    },
    sendMessageSuccess: (state, action: PayloadAction<{
      userMessage: ChatMessage;
      aiMessage: ChatMessage;
      crisisFlag: number;
      emergency: boolean;
    }>) => {
      state.isLoading = false;
      state.loading = false;
      state.messages.push(action.payload.userMessage);
      state.messages.push(action.payload.aiMessage);
      state.crisisFlag = action.payload.crisisFlag;
      state.emergencyDetected = action.payload.emergency;
    },
    sendMessageFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  setSessionId,
  setLoading,
  addMessage,
  addMessages,
  clearChat,
  setCrisisFlag,
  setEmergencyDetected,
  sendMessageStart,
  sendMessageSuccess,
  sendMessageFailure,
} = chatSlice.actions;

export default chatSlice.reducer;
