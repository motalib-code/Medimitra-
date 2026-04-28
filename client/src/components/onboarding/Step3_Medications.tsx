import React from 'react';
import { Pill, Plus } from 'lucide-react';

interface Props { onAddMedication: () => void; onSkip: () => void; medications: any[]; }

export default function Step3_Medications({ onAddMedication, onSkip, medications }: Props) {
  return (
    <div className="text-center space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">💊 Medications</h2>
        <p className="text-gray-500">Do you take any regular medications?</p>
      </div>
      {medications.length > 0 && (
        <div className="max-w-md mx-auto space-y-2">
          {medications.map((m, i) => (
            <div key={i} className="flex items-center gap-3 bg-teal-50 rounded-xl p-3">
              <Pill size={18} className="text-teal-600"/>
              <span className="font-medium text-gray-800">{m.name} — {m.dosage} {m.unit}</span>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-3 max-w-sm mx-auto">
        <button onClick={onAddMedication} className="px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 flex items-center justify-center gap-2 font-medium">
          <Plus size={18}/> Add Medication
        </button>
        <button onClick={onSkip} className="px-6 py-3 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 font-medium">
          Skip for Now
        </button>
      </div>
    </div>
  );
}
