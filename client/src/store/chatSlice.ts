import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatMessage } from '../types';

interface ChatState {
  messages: ChatMessage[];
  sessionId: string | null;
  loading: boolean;
  error: string | null;
  crisisFlag: number;
  emergencyDetected: boolean;
}

const initialState: ChatState = {
  messages: [],
  sessionId: null,
  loading: false,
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
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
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
      state.crisisFlag = 0;
      state.emergencyDetected = false;
    },
    setCrisisFlag: (state, action: PayloadAction<number>) => {
      state.crisisFlag = action.payload;
    },
    setEmergencyDetected: (state, action: PayloadAction<boolean>) => {
      state.emergencyDetected = action.payload;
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
} = chatSlice.actions;

export default chatSlice.reducer;
