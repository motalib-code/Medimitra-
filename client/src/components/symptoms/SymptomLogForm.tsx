import React, { useState } from 'react';
import { Plus, X, Search } from 'lucide-react';
import toast from 'react-hot-toast';

interface SymptomEntry {
  name: string;
  severity: number;
}

interface Props {
  onSubmit: (symptoms: SymptomEntry[], notes: string) => void;
  conditions?: string[];
}

const COMMON_SYMPTOMS: Record<string, string[]> = {
  diabetes: ['High blood sugar', 'Low blood sugar', 'Fatigue', 'Blurry vision', 'Thirst', 'Frequent urination', 'Numbness in feet', 'Slow healing'],
  hypertension: ['Headache', 'Dizziness', 'Chest pain', 'Shortness of breath', 'Nosebleed', 'Fatigue', 'Vision problems'],
  copd: ['Shortness of breath', 'Wheezing', 'Chest tightness', 'Chronic cough', 'Mucus production', 'Fatigue', 'Swollen ankles'],
  general: ['Headache', 'Fever', 'Nausea', 'Fatigue', 'Body aches', 'Dizziness', 'Stomach pain', 'Cough', 'Sore throat', 'Back pain'],
};

export default function SymptomLogForm({ onSubmit, conditions }: Props) {
  const [symptoms, setSymptoms] = useState<SymptomEntry[]>([]);
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const suggestedSymptoms = conditions?.length
    ? [...new Set(conditions.flatMap((c) => COMMON_SYMPTOMS[c.toLowerCase()] || []))]
    : COMMON_SYMPTOMS.general;

  const filteredSymptoms = suggestedSymptoms.filter(
    (s) =>
      s.toLowerCase().includes(search.toLowerCase()) &&
      !symptoms.find((e) => e.name === s)
  );

  const addSymptom = (name: string) => {
    if (symptoms.find((s) => s.name === name)) return;
    setSymptoms((prev) => [...prev, { name, severity: 5 }]);
    setSearch('');
    setShowSearch(false);
  };

  const removeSymptom = (name: string) => {
    setSymptoms((prev) => prev.filter((s) => s.name !== name));
  };

  const updateSeverity = (name: string, severity: number) => {
    setSymptoms((prev) =>
      prev.map((s) => (s.name === name ? { ...s, severity } : s))
    );
  };

  const getSeverityColor = (severity: number) => {
    if (severity <= 3) return 'text-emerald-600';
    if (severity <= 6) return 'text-amber-500';
    return 'text-red-500';
  };

  const getSeverityBg = (severity: number) => {
    if (severity <= 3) return 'bg-emerald-500';
    if (severity <= 6) return 'bg-amber-500';
    return 'bg-red-500';
  };

  const handleSubmit = () => {
    if (symptoms.length === 0) {
      toast.error('Please add at least one symptom');
      return;
    }
    onSubmit(symptoms, notes);
  };

  return (
    <div className="space-y-6">
      {/* Quick add from suggestions */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-3">Quick Add Symptoms</h3>
        <div className="flex flex-wrap gap-2">
          {suggestedSymptoms.slice(0, 8).map((symptom) => (
            <button
              key={symptom}
              onClick={() => addSymptom(symptom)}
              disabled={!!symptoms.find((s) => s.name === symptom)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
                symptoms.find((s) => s.name === symptom)
                  ? 'bg-teal-100 text-teal-700 opacity-50 cursor-not-allowed'
                  : 'bg-gray-100 text-gray-700 hover:bg-teal-100 hover:text-teal-700'
              }`}
            >
              + {symptom}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-teal-500">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setShowSearch(true);
            }}
            onFocus={() => setShowSearch(true)}
            placeholder="Search or add custom symptom..."
            className="flex-1 outline-none text-sm"
          />
          {search.trim() && (
            <button
              onClick={() => addSymptom(search.trim())}
              className="text-sm text-teal-600 font-medium hover:text-teal-700"
            >
              <Plus size={18} />
            </button>
          )}
        </div>

        {showSearch && search && filteredSymptoms.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10 max-h-40 overflow-y-auto">
            {filteredSymptoms.map((symptom) => (
              <button
                key={symptom}
                onClick={() => addSymptom(symptom)}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 first:rounded-t-xl last:rounded-b-xl"
              >
                {symptom}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Symptom severity sliders */}
      {symptoms.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">Rate Severity</h3>
          {symptoms.map((symptom) => (
            <div key={symptom.name} className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-800">{symptom.name}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold ${getSeverityColor(symptom.severity)}`}>
                    {symptom.severity}/10
                  </span>
                  <button
                    onClick={() => removeSymptom(symptom.name)}
                    className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={symptom.severity}
                onChange={(e) => updateSeverity(symptom.name, parseInt(e.target.value))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #10b981 0%, #f59e0b 50%, #ef4444 100%)`,
                }}
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Mild</span>
                <span>Moderate</span>
                <span>Severe</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Additional Notes
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
          placeholder="Any additional details about your symptoms..."
        />
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={symptoms.length === 0}
        className="w-full py-3 bg-teal-600 text-white font-medium rounded-xl hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Submit Symptom Log ({symptoms.length} symptom{symptoms.length !== 1 ? 's' : ''})
      </button>
    </div>
  );
}
