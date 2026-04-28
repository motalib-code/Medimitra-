import React from 'react';
import { User, Heart, Pill, Calendar } from 'lucide-react';

interface Props { patient: any; }

export default function PatientSummary({ patient }: Props) {
  if (!patient) return (
    <div className="bg-white rounded-2xl p-6 shadow-md text-center">
      <User className="mx-auto text-gray-300 mb-3" size={48}/>
      <p className="text-gray-500">No patient linked yet</p>
    </div>
  );

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md">
      <h3 className="font-bold text-gray-900 text-lg mb-4 flex items-center gap-2">
        <User size={20} className="text-blue-600"/> Patient Summary
      </h3>
      <div className="space-y-3">
        <div className="flex justify-between"><span className="text-gray-500">Name</span><span className="font-medium">{patient.firstName} {patient.lastName}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Age</span><span className="font-medium">{patient.age || 'N/A'}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Conditions</span><span className="font-medium text-right">{patient.conditions?.join(', ') || 'None'}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Last Mood</span><span className="font-medium">{patient.lastMoodScore ? `${['😢','😟','😐','🙂','😄'][patient.lastMoodScore-1]} ${patient.lastMoodScore}/5` : 'N/A'}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Status</span><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${patient.onboardingComplete ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{patient.onboardingComplete ? 'Active' : 'Onboarding'}</span></div>
      </div>
    </div>
  );
}
