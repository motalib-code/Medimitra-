import React from 'react';

interface Props { firstName: string; age: string; onChange: (field: string, value: string) => void; }

export default function Step1_Name({ firstName, age, onChange }: Props) {
  return (
    <div className="text-center space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Hi! I'm MediMitra 👋</h2>
        <p className="text-gray-500 text-lg">What should I call you?</p>
      </div>
      <div className="max-w-sm mx-auto space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 text-left">First Name *</label>
          <input type="text" value={firstName} onChange={e => onChange('firstName', e.target.value)} placeholder="Your name" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 text-lg text-center"/>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Age</label>
          <input type="number" value={age} onChange={e => onChange('age', e.target.value)} placeholder="Your age" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 text-lg text-center"/>
        </div>
      </div>
    </div>
  );
}
