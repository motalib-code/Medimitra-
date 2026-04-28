import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, CheckCircle, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

interface OnboardingData {
  firstName: string;
  age: string;
  conditions: string[];
  medications: { name: string; dosage: string; unit: string }[];
  caregiverEmail: string;
  wakeTime: string;
  sleepTime: string;
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    firstName: '',
    age: '',
    conditions: [],
    medications: [],
    caregiverEmail: '',
    wakeTime: '07:00',
    sleepTime: '22:00',
  });

  const conditionsList = [
    { id: 'diabetes', label: 'Diabetes', icon: '🩺' },
    { id: 'hypertension', label: 'Hypertension', icon: '❤️' },
    { id: 'heart_disease', label: 'Heart Disease', icon: '💔' },
    { id: 'copd', label: 'COPD', icon: '💨' },
    { id: 'mental_health', label: 'Mental Health', icon: '🧠' },
    { id: 'post_surgery', label: 'Post-Surgery', icon: '🏥' },
    { id: 'other', label: 'Other', icon: '📋' },
  ];

  const handleNextStep = () => {
    if (validateStep()) {
      setStep(step + 1);
    }
  };

  const handlePrevStep = () => {
    setStep(step - 1);
  };

  const validateStep = (): boolean => {
    switch (step) {
      case 1:
        if (!data.firstName || !data.age) {
          toast.error('Please fill in all fields');
          return false;
        }
        if (parseInt(data.age) < 1 || parseInt(data.age) > 150) {
          toast.error('Please enter a valid age');
          return false;
        }
        return true;
      case 2:
        if (data.conditions.length === 0) {
          toast.error('Please select at least one health condition');
          return false;
        }
        return true;
      case 3:
        // Medications are optional, but if added must be valid
        return true;
      case 4:
        // Caregiver is optional
        if (data.caregiverEmail && !data.caregiverEmail.includes('@')) {
          toast.error('Please enter a valid email address');
          return false;
        }
        return true;
      case 5:
        return true;
      default:
        return true;
    }
  };

  const handleToggleCondition = (conditionId: string) => {
    setData((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(conditionId)
        ? prev.conditions.filter((c) => c !== conditionId)
        : [...prev.conditions, conditionId],
    }));
  };

  const handleAddMedication = () => {
    setData((prev) => ({
      ...prev,
      medications: [...prev.medications, { name: '', dosage: '', unit: 'tablets' }],
    }));
  };

  const handleRemoveMedication = (index: number) => {
    setData((prev) => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index),
    }));
  };

  const handleUpdateMedication = (index: number, field: string, value: string) => {
    setData((prev) => {
      const medications = [...prev.medications];
      medications[index] = { ...medications[index], [field]: value };
      return { ...prev, medications };
    });
  };

  const handleCompleteOnboarding = async () => {
    if (!validateStep()) return;

    try {
      setLoading(true);
      const res = await api.post('/onboarding/complete', {
        firstName: data.firstName,
        age: parseInt(data.age),
        conditions: data.conditions,
        medications: data.medications.filter((m) => m.name),
        caregiverEmail: data.caregiverEmail || null,
        preferences: {
          wakeTime: data.wakeTime,
          sleepTime: data.sleepTime,
        },
      });

      if (res.data.success) {
        toast.success('Profile created! Welcome to MediMitra');
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error('Failed to complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  const progressPercentage = (step / 5) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome to MediMitra</h1>
          <p className="text-gray-600">Let's set up your health profile (Step {step} of 5)</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="w-full bg-gray-300 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-teal-500 to-teal-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-600">
            <span>Profile</span>
            <span>Conditions</span>
            <span>Medications</span>
            <span>Caregiver</span>
            <span>Done!</span>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {/* Step 1: Personal Info */}
          {step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-2xl font-bold text-gray-900">Tell us about yourself</h2>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">First Name</label>
                <input
                  type="text"
                  value={data.firstName}
                  onChange={(e) => setData({ ...data, firstName: e.target.value })}
                  placeholder="e.g., Raj"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Age</label>
                <input
                  type="number"
                  value={data.age}
                  onChange={(e) => setData({ ...data, age: e.target.value })}
                  placeholder="e.g., 45"
                  min="1"
                  max="150"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>
          )}

          {/* Step 2: Health Conditions */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-2xl font-bold text-gray-900">Your health conditions</h2>
              <p className="text-gray-600">Select all that apply to help us personalize your experience</p>

              <div className="grid grid-cols-2 gap-4">
                {conditionsList.map((condition) => (
                  <button
                    key={condition.id}
                    onClick={() => handleToggleCondition(condition.id)}
                    className={`p-4 rounded-lg border-2 transition text-left ${
                      data.conditions.includes(condition.id)
                        ? 'border-teal-600 bg-teal-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="text-3xl mb-2">{condition.icon}</div>
                    <p className="font-semibold text-gray-900">{condition.label}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Medications */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-2xl font-bold text-gray-900">Current medications (Optional)</h2>
              <p className="text-gray-600">Add your medications so we can track them</p>

              <div className="space-y-4">
                {data.medications.map((med, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-lg space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={med.name}
                        onChange={(e) => handleUpdateMedication(idx, 'name', e.target.value)}
                        placeholder="Medication name"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                      <input
                        type="text"
                        value={med.dosage}
                        onChange={(e) => handleUpdateMedication(idx, 'dosage', e.target.value)}
                        placeholder="Dosage"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                      <select
                        value={med.unit}
                        onChange={(e) => handleUpdateMedication(idx, 'unit', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      >
                        <option value="mg">mg</option>
                        <option value="ml">ml</option>
                        <option value="tablets">tablets</option>
                        <option value="units">units</option>
                      </select>
                    </div>
                    <button
                      onClick={() => handleRemoveMedication(idx)}
                      className="text-sm text-red-600 hover:text-red-700 font-medium"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={handleAddMedication}
                className="w-full px-4 py-2 border-2 border-dashed border-teal-400 text-teal-600 font-semibold rounded-lg hover:bg-teal-50"
              >
                + Add Medication
              </button>
            </div>
          )}

          {/* Step 4: Caregiver */}
          {step === 4 && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-2xl font-bold text-gray-900">Add a caregiver (Optional)</h2>
              <p className="text-gray-600">Invite someone to help monitor your health</p>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
                <AlertCircle className="text-blue-600 flex-shrink-0" size={20} />
                <p className="text-sm text-blue-800">The caregiver will receive an invite email and can monitor your health data</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Caregiver Email</label>
                <input
                  type="email"
                  value={data.caregiverEmail}
                  onChange={(e) => setData({ ...data, caregiverEmail: e.target.value })}
                  placeholder="caregiver@example.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>
          )}

          {/* Step 5: Preferences & Summary */}
          {step === 5 && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-2xl font-bold text-gray-900">Set your preferences</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Wake-up Time</label>
                  <input
                    type="time"
                    value={data.wakeTime}
                    onChange={(e) => setData({ ...data, wakeTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Sleep Time</label>
                  <input
                    type="time"
                    value={data.sleepTime}
                    onChange={(e) => setData({ ...data, sleepTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="p-6 bg-gradient-to-br from-teal-50 to-blue-50 rounded-lg border border-teal-200 space-y-3">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <CheckCircle className="text-teal-600" size={20} />
                  Profile Summary
                </h3>
                <div className="text-sm space-y-2 text-gray-700">
                  <p>✓ Name: <span className="font-semibold">{data.firstName}</span></p>
                  <p>✓ Age: <span className="font-semibold">{data.age}</span></p>
                  <p>✓ Conditions: <span className="font-semibold">{data.conditions.length} selected</span></p>
                  <p>✓ Medications: <span className="font-semibold">{data.medications.filter((m) => m.name).length} added</span></p>
                  <p>✓ Reminders: <span className="font-semibold">{data.wakeTime} - {data.sleepTime}</span></p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 mt-8">
            {step > 1 && (
              <button
                onClick={handlePrevStep}
                disabled={loading}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ChevronLeft size={20} />
                Back
              </button>
            )}

            {step < 5 ? (
              <button
                onClick={handleNextStep}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold rounded-lg hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                Next
                <ChevronRight size={20} />
              </button>
            ) : (
              <button
                onClick={handleCompleteOnboarding}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold rounded-lg hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Creating Profile...' : 'Complete & Get Started'}
                <CheckCircle size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Skip Button */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-600 hover:text-gray-900 font-medium text-sm"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
