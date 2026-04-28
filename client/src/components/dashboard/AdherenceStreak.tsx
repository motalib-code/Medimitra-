import React from 'react';
import { Flame } from 'lucide-react';

interface Props { streak: number; }

export default function AdherenceStreak({ streak }: Props) {
  return (
    <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-6 border border-orange-100 text-center">
      <Flame className="mx-auto text-orange-500 mb-2" size={32}/>
      <p className="text-4xl font-bold text-orange-600">{streak}</p>
      <p className="text-sm text-gray-600 mt-1">Day Streak 🔥</p>
      <p className="text-xs text-gray-400 mt-2">
        {streak > 0 ? "You're on a roll! Keep it up!" : "Start your streak today!"}
      </p>
    </div>
  );
}
