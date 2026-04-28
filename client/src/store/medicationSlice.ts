import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Medication, AdherenceLog } from '../types';

interface MedicationState {
  medications: Medication[];
  adherenceLogs: AdherenceLog[];
  isLoading: boolean;
  error: string | null;
  streak: number;
  todayStats: {
    taken: number;
    total: number;
  };
}

const initialState: MedicationState = {
  medications: [],
  adherenceLogs: [],
  isLoading: false,
  error: null,
  streak: 0,
  todayStats: {
    taken: 0,
    total: 0,
  },
};

const medicationSlice = createSlice({
  name: 'medications',
  initialState,
  reducers: {
    setMedications: (state, action: PayloadAction<Medication[]>) => {
      state.medications = action.payload;
    },
    addMedication: (state, action: PayloadAction<Medication>) => {
      state.medications.push(action.payload);
    },
    updateMedication: (state, action: PayloadAction<Medication>) => {
      const index = state.medications.findIndex((m) => m.id === action.payload.id);
      if (index !== -1) {
        state.medications[index] = action.payload;
      }
    },
    deleteMedication: (state, action: PayloadAction<string>) => {
      state.medications = state.medications.filter((m) => m.id !== action.payload);
    },
    setAdherenceLogs: (state, action: PayloadAction<AdherenceLog[]>) => {
      state.adherenceLogs = action.payload;
    },
    addAdherenceLog: (state, action: PayloadAction<AdherenceLog>) => {
      state.adherenceLogs.push(action.payload);
    },
    setStreak: (state, action: PayloadAction<number>) => {
      state.streak = action.payload;
    },
    setTodayStats: (state, action: PayloadAction<{ taken: number; total: number }>) => {
      state.todayStats = action.payload;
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
  setMedications,
  addMedication,
  updateMedication,
  deleteMedication,
  setAdherenceLogs,
  addAdherenceLog,
  setStreak,
  setTodayStats,
  setLoading,
  setError,
  clearError,
} = medicationSlice.actions;

export default medicationSlice.reducer;
