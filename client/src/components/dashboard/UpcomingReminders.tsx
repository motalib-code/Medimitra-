import React from 'react';
import { Clock, Check } from 'lucide-react';
import { Medication } from '../../types';

interface Props { medications: Medication[]; onTake?: (id: string) => void; }

export default function UpcomingReminders({ medications, onTake }: Props) {
  const upcoming = medications.filter(m => m.isActive).slice(0, 4);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md">
      <h2 className="font-bold text-gray-900 text-lg mb-4 flex items-center gap-2">
        <Clock size={20} className="text-teal-600"/> Upcoming Reminders
      </h2>
      {upcoming.length === 0 ? (
        <p className="text-gray-500 text-sm py-4 text-center">No upcoming reminders. Add medications to get started!</p>
      ) : (
        <div className="space-y-3">
          {upcoming.map(med => (
            <div key={med.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-teal-600 rounded-full"/>
                <div>
                  <p className="font-medium text-gray-900">{med.name}</p>
                  <p className="text-sm text-gray-500">{med.dosage} {med.unit} • {med.timesOfDay?.[0] || 'N/A'}</p>
                </div>
              </div>
              {onTake && (
                <button onClick={() => onTake(med.id)} className="px-3 py-1.5 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700 transition flex items-center gap-1">
                  <Check size={14}/> Take
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
