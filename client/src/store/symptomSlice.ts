import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SymptomLog, MoodLog } from '../types';

interface SymptomState {
  logs: SymptomLog[];
  isLoading: boolean;
  error: string | null;
  trendData: any[];
}

const initialState: SymptomState = {
  logs: [],
  isLoading: false,
  error: null,
  trendData: [],
};

const symptomSlice = createSlice({
  name: 'symptoms',
  initialState,
  reducers: {
    setSymptomLogs: (state, action: PayloadAction<SymptomLog[]>) => {
      state.logs = action.payload;
    },
    addSymptomLog: (state, action: PayloadAction<SymptomLog>) => {
      state.logs.push(action.payload);
    },
    setTrendData: (state, action: PayloadAction<any[]>) => {
      state.trendData = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { setSymptomLogs, addSymptomLog, setTrendData, setLoading, setError, clearError } = symptomSlice.actions;
export default symptomSlice.reducer;
