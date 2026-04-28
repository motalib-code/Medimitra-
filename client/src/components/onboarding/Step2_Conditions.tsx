import React from 'react';

interface Props { conditions: string[]; onChange: (conditions: string[]) => void; }

const OPTIONS = ['Diabetes', 'Hypertension', 'Heart Disease', 'COPD', 'Mental Health', 'Post-Surgery', 'Other'];

export default function Step2_Conditions({ conditions, onChange }: Props) {
  const toggle = (c: string) => {
    onChange(conditions.includes(c) ? conditions.filter(x => x !== c) : [...conditions, c]);
  };

  return (
    <div className="text-center space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Health Conditions</h2>
        <p className="text-gray-500">Select any conditions that apply to you</p>
      </div>
      <div className="max-w-md mx-auto grid grid-cols-2 gap-3">
        {OPTIONS.map(c => (
          <button key={c} onClick={() => toggle(c)} className={`px-4 py-3 rounded-xl border-2 font-medium transition ${conditions.includes(c) ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
