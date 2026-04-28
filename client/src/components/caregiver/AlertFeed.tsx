import React from 'react';
import { format } from 'date-fns';
import { CaregiverAlert } from '../../types';
import { AlertTriangle, Pill, Heart, CheckCircle, Bell } from 'lucide-react';

interface Props { alerts: CaregiverAlert[]; onMarkRead: (id: string) => void; }

const ICONS: Record<string, React.ReactNode> = {
  missed_dose: <Pill size={18} className="text-red-500"/>,
  crisis: <AlertTriangle size={18} className="text-red-600"/>,
  low_mood: <Heart size={18} className="text-amber-500"/>,
};

const COLORS: Record<string, string> = {
  missed_dose: 'border-l-red-400',
  crisis: 'border-l-red-600',
  low_mood: 'border-l-amber-400',
};

export default function AlertFeed({ alerts, onMarkRead }: Props) {
  const sorted = [...alerts].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md">
      <h3 className="font-bold text-gray-900 text-lg mb-4 flex items-center gap-2">
        <Bell size={20} className="text-red-500"/> Alert Feed
      </h3>
      {sorted.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-8">No alerts — your patient is doing well! 🌟</p>
      ) : (
        <div className="space-y-3">
          {sorted.map(alert => (
            <div key={alert.id} className={`flex items-start gap-3 p-3 rounded-xl border-l-4 ${COLORS[alert.alertType] || 'border-l-gray-300'} ${alert.isRead ? 'bg-gray-50 opacity-70' : 'bg-white shadow-sm'}`}>
              <div className="mt-0.5">{ICONS[alert.alertType]}</div>
              <div className="flex-1">
                <p className="text-sm text-gray-800">{alert.message}</p>
                <p className="text-xs text-gray-400 mt-1">{format(new Date(alert.createdAt), 'MMM d, h:mm a')}</p>
              </div>
              {!alert.isRead && (
                <button onClick={() => onMarkRead(alert.id)} className="text-xs text-teal-600 hover:text-teal-700 flex items-center gap-1">
                  <CheckCircle size={14}/> Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
