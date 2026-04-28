import React from 'react';
import { AlertTriangle, Phone, X } from 'lucide-react';
import { EMERGENCY_HELPLINES } from '../../utils/emergencyKeywords';

interface Props {
  level: number; // 1=mild, 2=moderate, 3=crisis
  onDismiss?: () => void;
}

export default function CrisisAlert({ level, onDismiss }: Props) {
  if (level === 0) return null;

  const config = {
    1: { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-800', icon: 'text-amber-500', label: 'We notice you might be going through a tough time.' },
    2: { bg: 'bg-orange-50 border-orange-200', text: 'text-orange-800', icon: 'text-orange-500', label: 'It sounds like you\'re struggling. You don\'t have to face this alone.' },
    3: { bg: 'bg-red-50 border-red-300', text: 'text-red-800', icon: 'text-red-500', label: '⚠️ If you are in immediate danger, please call emergency services.' },
  }[level] || { bg: 'bg-gray-50', text: 'text-gray-800', icon: 'text-gray-500', label: '' };

  return (
    <div className={`${config.bg} border rounded-2xl p-4 animate-slide-in`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className={config.icon} size={20} />
          <span className={`font-semibold ${config.text}`}>{config.label}</span>
        </div>
        {onDismiss && level < 3 && (
          <button onClick={onDismiss} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {Object.values(EMERGENCY_HELPLINES).map((h, i) => (
          <a key={i} href={`tel:${h.number}`} className={`flex items-center gap-2 px-3 py-2 bg-white rounded-lg ${config.text} hover:shadow-sm transition`}>
            <Phone size={14} />
            <span className="text-sm font-medium">{h.name}: {h.number}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
