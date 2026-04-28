import React, { useState } from 'react';

interface Props {
  onSubmit: (score: number, note: string) => void;
  todayLogged?: boolean;
}

const MOODS = [
  { score: 1, emoji: '😢', label: 'Very Low', color: 'hover:bg-red-50 hover:ring-red-200' },
  { score: 2, emoji: '😟', label: 'Low', color: 'hover:bg-orange-50 hover:ring-orange-200' },
  { score: 3, emoji: '😐', label: 'Okay', color: 'hover:bg-amber-50 hover:ring-amber-200' },
  { score: 4, emoji: '🙂', label: 'Good', color: 'hover:bg-emerald-50 hover:ring-emerald-200' },
  { score: 5, emoji: '😄', label: 'Great', color: 'hover:bg-teal-50 hover:ring-teal-200' },
];

const SELECTED_COLORS: Record<number, string> = {
  1: 'bg-red-50 ring-2 ring-red-300',
  2: 'bg-orange-50 ring-2 ring-orange-300',
  3: 'bg-amber-50 ring-2 ring-amber-300',
  4: 'bg-emerald-50 ring-2 ring-emerald-300',
  5: 'bg-teal-50 ring-2 ring-teal-300',
};

export default function MoodCheckin({ onSubmit, todayLogged }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [note, setNote] = useState('');

  if (todayLogged) {
    return (
      <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl p-8 text-center">
        <div className="text-5xl mb-3">✅</div>
        <h3 className="font-semibold text-gray-900 text-lg">Mood Logged Today!</h3>
        <p className="text-gray-500 text-sm mt-1">Come back tomorrow for your next check-in</p>
      </div>
    );
  }

  const handleSubmit = () => {
    if (selected === null) return;
    onSubmit(selected, note);
  };

  return (
    <div className="bg-white rounded-2xl p-8 shadow-md">
      <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">How are you feeling today?</h2>
      <p className="text-gray-500 text-center mb-8">Tap to select your mood</p>

      {/* Emoji grid */}
      <div className="flex justify-center gap-4 mb-8">
        {MOODS.map((mood) => (
          <button
            key={mood.score}
            onClick={() => setSelected(mood.score)}
            className={`flex flex-col items-center p-4 rounded-2xl transition-all duration-200 ${
              selected === mood.score
                ? `${SELECTED_COLORS[mood.score]} scale-110 shadow-md`
                : `bg-gray-50 ${mood.color} ring-1 ring-transparent`
            }`}
          >
            <span className="text-4xl mb-2">{mood.emoji}</span>
            <span className={`text-sm font-medium ${
              selected === mood.score ? 'text-gray-800' : 'text-gray-500'
            }`}>
              {mood.label}
            </span>
          </button>
        ))}
      </div>

      {/* Note */}
      {selected !== null && (
        <div className="animate-fade-in space-y-4">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
            placeholder="Want to share more about how you're feeling? (optional)"
          />
          <button
            onClick={handleSubmit}
            className="w-full py-3 bg-teal-600 text-white font-medium rounded-xl hover:bg-teal-700 transition"
          >
            Submit Mood Check-in
          </button>
        </div>
      )}
    </div>
  );
}
