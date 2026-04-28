import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MoodLog } from '../types';

interface MoodState {
  logs: MoodLog[];
  isLoading: boolean;
  error: string | null;
  weeklyAverage: number;
  trend: 'improving' | 'stable' | 'declining';
  todayLogged: boolean;
}

const initialState: MoodState = {
  logs: [],
  isLoading: false,
  error: null,
  weeklyAverage: 3,
  trend: 'stable',
  todayLogged: false,
};

const moodSlice = createSlice({
  name: 'moods',
  initialState,
  reducers: {
    setMoodLogs: (state, action: PayloadAction<MoodLog[]>) => {
      state.logs = action.payload;
    },
    addMoodLog: (state, action: PayloadAction<MoodLog>) => {
      state.logs.push(action.payload);
      state.todayLogged = true;
    },
    setWeeklyAverage: (state, action: PayloadAction<number>) => {
      state.weeklyAverage = action.payload;
    },
    setTrend: (state, action: PayloadAction<'improving' | 'stable' | 'declining'>) => {
      state.trend = action.payload;
    },
    setTodayLogged: (state, action: PayloadAction<boolean>) => {
      state.todayLogged = action.payload;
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

export const {
  setMoodLogs,
  addMoodLog,
  setWeeklyAverage,
  setTrend,
  setTodayLogged,
  setLoading,
  setError,
  clearError,
} = moodSlice.actions;

export default moodSlice.reducer;
