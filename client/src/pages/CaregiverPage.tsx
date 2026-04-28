import React, { useState, useEffect } from 'react';
import { AlertCircle, Activity, TrendingDown } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export default function CaregiverPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [adherenceData, setAdherenceData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPatientData();
  }, []);

  const loadPatientData = async () => {
    try {
      setLoading(true);
      // For now, we'll display a message that patient linking is needed
      // In a full implementation, this would fetch linked patients from the backend
      toast.info('Caregiver Dashboard - Link a patient to get started');
    } catch (error) {
      toast.error('Failed to load caregiver data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">🏥 Caregiver Portal</h1>
        <p className="text-gray-600 mt-2">Monitor and support your patients' health journey</p>
      </div>

      {patients.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center">
          <AlertCircle size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Patients Linked</h3>
          <p className="text-gray-600 mb-4">Ask your patients to link you as a caregiver to get started</p>
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">
            Learn More
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patient List */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-lg font-bold mb-4">My Patients</h2>
            <div className="space-y-2">
              {patients.map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => setSelectedPatient(patient)}
                  className={`w-full text-left px-4 py-3 rounded-lg font-medium transition ${
                    selectedPatient?.id === patient.id
                      ? 'bg-teal-100 text-teal-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {patient.firstName} {patient.lastName}
                </button>
              ))}
            </div>
          </div>

          {/* Patient Summary */}
          {selectedPatient && (
            <div className="lg:col-span-2 space-y-6">
              {/* Patient Info */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <h3 className="text-xl font-bold mb-4">{selectedPatient.firstName}'s Summary</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600 text-sm">Age</p>
                    <p className="text-2xl font-bold text-gray-900">{selectedPatient.age}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Conditions</p>
                    <p className="text-sm font-medium text-gray-900">{selectedPatient.conditions?.join(', ') || 'None'}</p>
                  </div>
                </div>
              </div>

              {/* Recent Alerts */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <AlertCircle className="text-red-600" size={20} />
                  Recent Alerts
                </h3>
                {alerts.length === 0 ? (
                  <p className="text-gray-600">No recent alerts</p>
                ) : (
                  <div className="space-y-3">
                    {alerts.map((alert, idx) => (
                      <div key={idx} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="font-medium text-red-900">{alert.alertType}</p>
                        <p className="text-sm text-red-700 mt-1">{alert.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Adherence Calendar */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Activity className="text-teal-600" size={20} />
                  Adherence This Week
                </h3>
                <div className="flex gap-1">
                  {[...Array(7)].map((_, i) => {
                    const date = new Date();
                    date.setDate(date.getDate() - (6 - i));
                    const adherence = Math.random();
                    return (
                      <div key={i} className="flex-1 text-center">
                        <div
                          className={`w-full h-12 rounded-lg mb-2 ${
                            adherence > 0.8
                              ? 'bg-green-300'
                              : adherence > 0.5
                                ? 'bg-yellow-300'
                                : 'bg-red-300'
                          }`}
                        ></div>
                        <p className="text-xs text-gray-600">{date.getDate()}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
