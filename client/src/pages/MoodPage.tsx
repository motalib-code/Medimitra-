import React, { useState, useEffect } from 'react';
import { Heart, Award, Copy, Wind, Droplet } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export default function MoodPage() {
  const [score, setScore] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [activity, setActivity] = useState<string | null>(null);

  useEffect(() => {
    loadTodaysMood();
  }, []);

  const loadTodaysMood = async () => {
    try {
      const res = await api.get('/mood/today');
      if (res.data.success && res.data.data) {
        setScore(res.data.data.score);
        setNote(res.data.data.note);
        setAiResponse(res.data.data.ai_response);
      }
    } catch (error) {
      console.error('Failed to load mood');
    }
  };

  const handleMoodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (score === null) {
      toast.error('Please select a mood');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/mood/checkin', { score, note });
      if (res.data.success) {
        setAiResponse(res.data.data.ai_response);
        setScore(res.data.data.score);
        toast.success('Mood check-in saved!');
      }
    } catch (error) {
      toast.error('Failed to save mood');
    } finally {
      setLoading(false);
    }
  };

  const moodEmojis = [
    { emoji: '😢', label: 'Not Well', value: 1 },
    { emoji: '😟', label: 'Worried', value: 2 },
    { emoji: '😐', label: 'Okay', value: 3 },
    { emoji: '🙂', label: 'Good', value: 4 },
    { emoji: '😄', label: 'Great', value: 5 },
  ];

  const activities = [
    {
      id: 'breathing',
      name: 'Box Breathing',
      icon: Wind,
      description: '4-4-4-4 breathing technique for calm',
      guide: [
        'Breathe in for 4 counts',
        'Hold for 4 counts',
        'Breathe out for 4 counts',
        'Hold for 4 counts',
        'Repeat 5-10 times',
      ],
    },
    {
      id: 'hydration',
      name: 'Stay Hydrated',
      icon: Droplet,
      description: 'Drink a glass of water mindfully',
      guide: [
        'Get a glass of water',
        'Find a comfortable place',
        'Drink slowly and mindfully',
        'Notice the temperature and taste',
        'Finish and take a moment',
      ],
    },
    {
      id: 'gratitude',
      name: 'Gratitude Reflection',
      icon: Heart,
      description: 'Write down 3 things you\'re grateful for',
      guide: [
        'Find a quiet place',
        'Think of 3 things you\'re grateful for',
        'They can be big or small',
        'Write them down if possible',
        'Reflect on why they matter',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">🧘 Wellness & Mood</h1>
        <p className="text-gray-600 mt-2">Check in with yourself and practice wellness activities</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Mood Check-In */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <h2 className="text-xl font-bold mb-4">Today's Mood</h2>
            <form onSubmit={handleMoodSubmit} className="space-y-4">
              {/* Emoji Scale */}
              <div className="flex justify-between gap-1 mb-4">
                {moodEmojis.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setScore(m.value)}
                    className={`text-3xl p-2 rounded-lg transition ${
                      score === m.value ? 'bg-pink-200 scale-110' : 'hover:bg-gray-100'
                    }`}
                    title={m.label}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>

              {/* Note */}
              <textarea
                placeholder="How are you feeling? (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                rows={3}
              />

              <button
                type="submit"
                disabled={loading || score === null}
                className="w-full px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Check-In'}
              </button>
            </form>
          </div>
        </div>

        {/* AI Response */}
        <div className="lg:col-span-2">
          {aiResponse && (
            <div className="bg-white rounded-2xl p-6 shadow-md">
              <h2 className="text-xl font-bold mb-4">MediMitra's Response</h2>
              <div className="bg-pink-50 rounded-lg p-4 border border-pink-200">
                <p className="text-gray-800">{aiResponse}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Wellness Activities */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">🌟 Wellness Activities</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activities.map((act) => {
            const Icon = act.icon;
            const isActive = activity === act.id;
            return (
              <div key={act.id} className={`bg-white rounded-2xl p-6 shadow-md cursor-pointer hover:shadow-lg transition ${isActive ? 'ring-2 ring-pink-400' : ''}`} onClick={() => setActivity(isActive ? null : act.id)}>
                <Icon className="text-pink-600 mb-3" size={32} />
                <h3 className="font-bold text-lg mb-1">{act.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{act.description}</p>

                {isActive && (
                  <div className="mt-4 space-y-2 bg-gray-50 p-3 rounded-lg">
                    {act.guide.map((step, idx) => (
                      <div key={idx} className="flex gap-2 text-sm">
                        <span className="font-bold text-pink-600">{idx + 1}.</span>
                        <span className="text-gray-700">{step}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* History Toggle */}
      <div className="mt-8">
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="text-teal-600 hover:text-teal-700 font-medium flex items-center gap-2"
        >
          <Award size={20} />
          {showHistory ? 'Hide' : 'View'} Mood History
        </button>
      </div>

      {showHistory && (
        <div className="mt-4 bg-white rounded-2xl p-6 shadow-md">
          <h3 className="font-bold text-lg mb-4">Recent Mood Entries</h3>
          <div className="space-y-2 text-sm">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-2 border-b">
                <span className="text-gray-500">{new Date(Date.now() - i * 24 * 60 * 60 * 1000).toLocaleDateString()}</span>
                <span className="text-2xl">{moodEmojis[Math.floor(Math.random() * 5)].emoji}</span>
                <span className="text-gray-600">{Math.floor(Math.random() * 5) + 1}/5</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
