import React from 'react';
import { Users, AlertTriangle, Pill, Activity } from 'lucide-react';
import { CaregiverAlert } from '../../types';
import AlertFeed from './AlertFeed';
import PatientSummary from './PatientSummary';

interface Props {
  alerts: CaregiverAlert[];
  patient: any;
  onMarkRead: (id: string) => void;
}

export default function CaregiverDashboard({ alerts, patient, onMarkRead }: Props) {
  const unread = alerts.filter(a => !a.isRead).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3">
          <Users size={28}/>
          <div>
            <h1 className="text-2xl font-bold">Caregiver Dashboard</h1>
            <p className="text-blue-100">Monitor your patient's health and well-being</p>
          </div>
        </div>
        {unread > 0 && (
          <div className="mt-3 bg-white/20 rounded-lg px-3 py-2 text-sm">
            ⚠️ You have <strong>{unread}</strong> unread alert{unread!==1?'s':''}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <PatientSummary patient={patient}/>
        </div>
        <div className="lg:col-span-2">
          <AlertFeed alerts={alerts} onMarkRead={onMarkRead}/>
        </div>
      </div>
    </div>
  );
}
