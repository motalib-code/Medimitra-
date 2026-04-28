import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { Toaster } from 'react-hot-toast';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import ChatbotPage from './pages/ChatbotPage';
import MedicationsPage from './pages/MedicationsPage';
import SymptomsPage from './pages/SymptomsPage';
import MoodPage from './pages/MoodPage';
import SettingsPage from './pages/SettingsPage';
import CaregiverPage from './pages/CaregiverPage';

// Layout
import Layout from './components/layout/Layout';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Toaster position="top-right" />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes */}
          <Route element={<Layout />}>
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/chat" element={<ChatbotPage />} />
            <Route path="/medications" element={<MedicationsPage />} />
            <Route path="/symptoms" element={<SymptomsPage />} />
            <Route path="/mood" element={<MoodPage />} />
            <Route path="/caregiver" element={<CaregiverPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Route>
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;
