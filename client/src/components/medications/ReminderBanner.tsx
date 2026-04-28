import React from 'react';
import { Bell, X, Clock, Check } from 'lucide-react';

interface Props {
  medName: string;
  dosage: string;
  time: string;
  onTake: () => void;
  onSnooze: (minutes: number) => void;
  onDismiss: () => void;
}

export default function ReminderBanner({ medName, dosage, time, onTake, onSnooze, onDismiss }: Props) {
  return (
    <div className="bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-2xl p-4 shadow-lg animate-slide-in relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />

      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Bell size={20} />
          </div>
          <div>
            <p className="font-semibold text-lg">💊 Medication Reminder</p>
            <p className="text-teal-100 text-sm">
              Time for your {medName} ({dosage})
            </p>
            <p className="text-teal-200 text-xs flex items-center gap-1 mt-0.5">
              <Clock size={12} /> {time}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onTake}
            className="px-4 py-2 bg-white text-teal-600 rounded-lg font-medium hover:bg-gray-100 transition flex items-center gap-1"
          >
            <Check size={16} /> Take Now
          </button>
          <button
            onClick={() => onSnooze(15)}
            className="px-3 py-2 bg-white/20 rounded-lg font-medium hover:bg-white/30 transition text-sm"
          >
            Snooze 15m
          </button>
          <button
            onClick={onDismiss}
            className="p-1.5 hover:bg-white/20 rounded-lg transition"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
