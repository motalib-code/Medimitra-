import React, { useState } from 'react';
import { Users } from 'lucide-react';

interface Props { caregiverEmail: string; onChange: (email: string) => void; onSkip: () => void; }

export default function Step4_Caregiver({ caregiverEmail, onChange, onSkip }: Props) {
  const [linkCaregiver, setLinkCaregiver] = useState(false);
  return (
    <div className="text-center space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">👨‍👩‍👦 Caregiver</h2>
        <p className="text-gray-500">Is there someone who helps care for you?</p>
      </div>
      {!linkCaregiver ? (
        <div className="flex flex-col gap-3 max-w-sm mx-auto">
          <button onClick={() => setLinkCaregiver(true)} className="px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 flex items-center justify-center gap-2 font-medium">
            <Users size={18}/> Yes — Link Caregiver
          </button>
          <button onClick={onSkip} className="px-6 py-3 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 font-medium">
            No, I manage independently
          </button>
        </div>
      ) : (
        <div className="max-w-sm mx-auto space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Caregiver Email</label>
            <input type="email" value={caregiverEmail} onChange={e => onChange(e.target.value)} placeholder="caregiver@email.com" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500"/>
          </div>
          <p className="text-xs text-gray-400">They will receive an invite to create a caregiver account</p>
        </div>
      )}
    </div>
  );
}
