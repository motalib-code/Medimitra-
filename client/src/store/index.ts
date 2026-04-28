import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import chatReducer from './chatSlice';
import medicationReducer from './medicationSlice';
import symptomReducer from './symptomSlice';
import moodReducer from './moodSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    chat: chatReducer,
    medications: medicationReducer,
    symptoms: symptomReducer,
    moods: moodReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
