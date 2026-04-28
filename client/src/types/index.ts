// User Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName?: string;
  age?: number;
  role: 'patient' | 'caregiver' | 'admin';
  conditions: string[];
  wakeTime: string;
  sleepTime: string;
  fontSizePreference: number;
  mfaEnabled: boolean;
  caregiverId?: string;
  lastMoodScore?: number;
  lastMoodDate?: string;
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

// Medication Types
export interface Medication {
  id: string;
  userId: string;
  name: string;
  dosage: string;
  unit: 'mg' | 'ml' | 'tablets' | 'units' | 'drops';
  frequency: string;
  timesOfDay: string[];
  startDate: string;
  endDate?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AdherenceLog {
  id: string;
  medicationId: string;
  userId: string;
  scheduledTime: string;
  takenAt?: string;
  status: 'taken' | 'missed' | 'snoozed';
  snoozedUntil?: string;
  createdAt: string;
}

// Routine Types
export interface Routine {
  id: string;
  userId: string;
  type: string;
  label: string;
  frequency: string;
  timesOfDay: string[];
  daysOfWeek: number[];
  notes?: string;
  isPaused: boolean;
  pausedUntil?: string;
  isActive: boolean;
  createdAt: string;
}

// Symptom Types
export interface SymptomLog {
  id: string;
  userId: string;
  symptoms: Symptom[];
  notes?: string;
  moodAtLog?: number;
  loggedAt: string;
}

export interface Symptom {
  name: string;
  severity: number;
  unit?: string;
}

// Mood Types
export interface MoodLog {
  id: string;
  userId: string;
  score: number;
  note?: string;
  aiResponse?: string;
  loggedAt: string;
}

// Chat Types
export interface ChatMessage {
  id: string;
  userId: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  crisisFlag: number;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  startedAt: string;
  lastMessageAt: string;
  messageCount: number;
}

// Caregiver Types
export interface CaregiverAlert {
  id: string;
  caregiverId: string;
  patientId: string;
  alertType: 'missed_dose' | 'crisis' | 'low_mood';
  message: string;
  isRead: boolean;
  createdAt: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
  role: 'patient' | 'caregiver';
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

// Wellness Activity Types
export interface WellnessActivity {
  id: string;
  type: 'breathing' | 'bodyscan' | 'gratitude' | 'movement' | 'hydration';
  title: string;
  description: string;
  duration?: number;
  steps?: string[];
}

// Stats Types
export interface AdherenceStats {
  todayCount: number;
  todayTotal: number;
  weeklyRate: number;
  monthlyRate: number;
  streak: number;
}

export interface MoodStats {
  weeklyAverage: number;
  trend: 'improving' | 'stable' | 'declining';
  lowestDay?: string;
  highestDay?: string;
}

// Dashboard Types
export interface DashboardData {
  adherenceStats: AdherenceStats;
  upcomingReminders: (Medication | Routine)[];
  todayMood?: MoodLog;
  lastSymptomLog?: SymptomLog;
  recentChats: ChatSession[];
}
