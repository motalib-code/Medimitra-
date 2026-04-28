import React from 'react';
import { Pill, TrendingUp, Smile, Activity } from 'lucide-react';

interface Props {
  adherence: { taken: number; total: number; percentage: number };
  streak: number;
  mood: { score: number; logged: boolean } | null;
}

const EMOJIS = ['😢','😟','😐','🙂','😄'];

export default function QuickStats({ adherence, streak, mood }: Props) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-700 text-sm">Today's Adherence</h3>
          <Pill className="text-teal-600" size={20}/>
        </div>
        <p className="text-3xl font-bold text-teal-600">{adherence.taken}/{adherence.total}</p>
        <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-teal-600 rounded-full transition-all" style={{width:`${adherence.percentage}%`}}/>
        </div>
        <p className="text-xs text-gray-500 mt-1">{adherence.percentage}% complete</p>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-700 text-sm">Streak</h3>
          <Activity className="text-orange-500" size={20}/>
        </div>
        <p className="text-3xl font-bold text-orange-500">{streak}🔥</p>
        <p className="text-xs text-gray-500 mt-1">Days of perfect adherence</p>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-700 text-sm">Today's Mood</h3>
          <Smile className="text-pink-500" size={20}/>
        </div>
        {mood?.logged ? (
          <>
            <p className="text-3xl font-bold text-pink-500">{EMOJIS[mood.score-1]}</p>
            <p className="text-xs text-gray-500 mt-1">{mood.score}/5 • Logged today</p>
          </>
        ) : (
          <p className="text-sm text-gray-400">Not logged yet</p>
        )}
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-700 text-sm">Wellness</h3>
          <TrendingUp className="text-blue-500" size={20}/>
        </div>
        <p className="text-3xl font-bold text-blue-500">🌟</p>
        <p className="text-xs text-gray-500 mt-1">Keep going!</p>
      </div>
    </div>
  );
}
