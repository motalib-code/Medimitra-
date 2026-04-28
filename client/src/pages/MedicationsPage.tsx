import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { Pill, TrendingUp, Smile, Calendar, Activity, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [adherence, setAdherence] = useState<any>(null);
  const [streak, setStreak] = useState(0);
  const [mood, setMood] = useState<any>(null);
  const [medications, setMedications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [medRes, adhRes, streakRes, moodRes] = await Promise.all([
        api.get('/medications'),
        api.get('/adherence/stats?period=day'),
        api.get('/adherence/streak'),
        api.get('/mood/today'),
      ]);

      if (medRes.data.success) setMedications(medRes.data.data);
      if (adhRes.data.success) setAdherence(adhRes.data.data);
      if (streakRes.data.success) setStreak(streakRes.data.data.currentStreak);
      if (moodRes.data.success) setMood(moodRes.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">
          {getGreeting()}, {user?.firstName}! 🌸
        </h1>
        <p className="text-gray-600 mt-2">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        <p className="text-gray-600 mt-1">You're doing great! Keep up the healthy habits.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Adherence Card */}
        <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-700">Today's Adherence</h3>
            <Pill className="text-teal-600" size={24} />
          </div>
          {adherence && (
            <>
              <p className="text-3xl font-bold text-teal-600">{adherence.taken_doses}/{adherence.total_doses}</p>
              <p className="text-sm text-gray-600 mt-2">{adherence.adherence_percentage}% Complete</p>
              <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-teal-600 rounded-full" style={{ width: `${adherence.adherence_percentage}%` }}></div>
              </div>
            </>
          )}
        </div>

        {/* Streak Card */}
        <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-700">Current Streak</h3>
            <Activity className="text-orange-500" size={24} />
          </div>
          <p className="text-3xl font-bold text-orange-500">{streak}🔥</p>
          <p className="text-sm text-gray-600 mt-2">Days of perfect adherence</p>
        </div>

        {/* Mood Card */}
        <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-700">Today's Mood</h3>
            <Smile className="text-pink-500" size={24} />
          </div>
          {mood ? (
            <>
              <p className="text-3xl font-bold text-pink-500">
                {['😢', '😟', '😐', '🙂', '😄'][mood.score - 1]}
              </p>
              <p className="text-sm text-gray-600 mt-2">{mood.score}/5 • Logged today</p>
            </>
          ) : (
            <p className="text-gray-500 text-sm">Not logged yet</p>
          )}
        </div>

        {/* Last Activity */}
        <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-700">Last Activity</h3>
            <Calendar className="text-blue-500" size={24} />
          </div>
          <p className="text-gray-600 text-sm">Medications updated</p>
          <p className="text-sm text-gray-500 mt-2">2 hours ago</p>
        </div>
      </div>

      {/* Upcoming Reminders */}
      <div className="bg-white rounded-2xl p-6 shadow-md mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">📋 Upcoming Reminders</h2>
        {medications.length === 0 ? (
          <p className="text-gray-600">No medications scheduled. Add one to get started!</p>
        ) : (
          <div className="space-y-3">
            {medications.slice(0, 3).map((med) => (
              <div key={med.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-teal-600 rounded-full"></div>
                  <div>
                    <p className="font-medium text-gray-900">{med.name}</p>
                    <p className="text-sm text-gray-600">{med.dosage} • {med.times_of_day?.[0] || 'Check time'}</p>
                  </div>
                </div>
                <button className="px-3 py-1 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700">
                  Take Now
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <a href="/chat" className="bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-2xl p-6 hover:shadow-lg transition text-center">
          <div className="text-3xl mb-2">💬</div>
          <h3 className="font-semibold">Chat</h3>
          <p className="text-sm text-teal-100 mt-1">Talk to MediMitra</p>
        </a>
        <a href="/medications" className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 hover:shadow-lg transition text-center">
          <div className="text-3xl mb-2">💊</div>
          <h3 className="font-semibold">Medications</h3>
          <p className="text-sm text-blue-100 mt-1">Manage meds</p>
        </a>
        <a href="/symptoms" className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl p-6 hover:shadow-lg transition text-center">
          <div className="text-3xl mb-2">📋</div>
          <h3 className="font-semibold">Symptoms</h3>
          <p className="text-sm text-purple-100 mt-1">Log symptoms</p>
        </a>
        <a href="/mood" className="bg-gradient-to-br from-pink-500 to-pink-600 text-white rounded-2xl p-6 hover:shadow-lg transition text-center">
          <div className="text-3xl mb-2">🧘</div>
          <h3 className="font-semibold">Wellness</h3>
          <p className="text-sm text-pink-100 mt-1">Check-in</p>
        </a>
      </div>
    </div>
  );
}
