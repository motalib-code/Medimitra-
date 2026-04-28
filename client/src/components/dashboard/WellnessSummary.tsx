import React from 'react';
import { Sparkles } from 'lucide-react';

interface Props { userName: string; summary?: string; }

export default function WellnessSummary({ userName, summary }: Props) {
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"/>
      <div className="relative">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={18}/>
          <p className="text-teal-100 text-sm">AI Wellness Summary</p>
        </div>
        <h1 className="text-3xl font-bold mb-2">{greeting()}, {userName}! 🌸</h1>
        <p className="text-teal-100">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        {summary && <p className="mt-3 text-white/90 text-sm leading-relaxed">{summary}</p>}
      </div>
    </div>
  );
}
