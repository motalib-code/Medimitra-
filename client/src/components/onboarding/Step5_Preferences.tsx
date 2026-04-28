import React from 'react';
import { Clock, Type, Bell } from 'lucide-react';

interface Props {
  wakeTime: string; sleepTime: string; fontSize: number; notifications: string;
  onChange: (field: string, value: any) => void;
}

export default function Step5_Preferences({ wakeTime, sleepTime, fontSize, notifications, onChange }: Props) {
  return (
    <div className="text-center space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">⚙️ Preferences</h2>
        <p className="text-gray-500">Customize your experience</p>
      </div>
      <div className="max-w-sm mx-auto space-y-6 text-left">
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1"><Clock size={14} className="inline mr-1"/>Wake Time</label>
            <input type="time" value={wakeTime} onChange={e => onChange('wakeTime', e.target.value)} className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-teal-500"/>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1"><Clock size={14} className="inline mr-1"/>Sleep Time</label>
            <input type="time" value={sleepTime} onChange={e => onChange('sleepTime', e.target.value)} className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-teal-500"/>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2"><Type size={14} className="inline mr-1"/>Font Size</label>
          <div className="flex gap-2">
            {[{v:16,l:'Normal'},{v:20,l:'Large'},{v:24,l:'Extra Large'}].map(o => (
              <button key={o.v} onClick={() => onChange('fontSize', o.v)} className={`flex-1 py-2 rounded-xl border-2 text-sm font-medium transition ${fontSize===o.v ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-gray-200 text-gray-600'}`} style={{fontSize: `${o.v * 0.75}px`}}>
                {o.l}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2"><Bell size={14} className="inline mr-1"/>Notifications</label>
          <div className="flex gap-2">
            {['push','email','both'].map(n => (
              <button key={n} onClick={() => onChange('notifications', n)} className={`flex-1 py-2 rounded-xl border-2 text-sm font-medium capitalize transition ${notifications===n ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-gray-200 text-gray-600'}`}>
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
