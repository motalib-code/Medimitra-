import React, { useEffect, useState } from 'react';
import { Activity, Plus, TrendingUp, Download } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface SymptomLog {
  id: string;
  symptomType: string;
  severity: number;
  notes: string;
  condition?: string;
  createdAt: string;
}

interface TrendData {
  date: string;
  [key: string]: number | string;
}

export default function SymptomsPage() {
  const [activeTab, setActiveTab] = useState<'log' | 'history' | 'trends' | 'export'>('log');
  const [symptoms, setSymptoms] = useState<SymptomLog[]>([]);
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCondition, setSelectedCondition] = useState('general');
  const [trendPeriod, setTrendPeriod] = useState('7days');

  const conditions = [
    { id: 'diabetes', name: 'Diabetes', symptoms: ['High Blood Sugar', 'Fatigue', 'Increased Thirst', 'Frequent Urination'] },
    { id: 'hypertension', name: 'Hypertension', symptoms: ['Headache', 'Dizziness', 'Chest Discomfort', 'Shortness of Breath'] },
    { id: 'copd', name: 'COPD', symptoms: ['Shortness of Breath', 'Persistent Cough', 'Wheezing', 'Chest Tightness'] },
    { id: 'general', name: 'General', symptoms: ['Pain', 'Fever', 'Nausea', 'Fatigue', 'Headache'] },
  ];

  const [formData, setFormData] = useState({
    symptomType: '',
    severity: 5,
    notes: '',
  });

  useEffect(() => {
    loadSymptoms();
    loadTrends();
  }, [trendPeriod]);

  const loadSymptoms = async () => {
    try {
      setLoading(true);
      const res = await api.get('/symptoms/history');
      if (res.data.success) {
        setSymptoms(res.data.data || []);
      }
    } catch (error) {
      toast.error('Failed to load symptoms');
    } finally {
      setLoading(false);
    }
  };

  const loadTrends = async () => {
    try {
      const res = await api.get(`/symptoms/trends?period=${trendPeriod}`);
      if (res.data.success) {
        setTrendData(res.data.data || []);
      }
    } catch (error) {
      toast.error('Failed to load trends');
    }
  };

  const handleAddSymptom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.symptomType) {
      toast.error('Please select a symptom');
      return;
    }

    try {
      const res = await api.post('/symptoms/log', {
        ...formData,
        condition: selectedCondition,
      });
      if (res.data.success) {
        toast.success('Symptom logged');
        setFormData({ symptomType: '', severity: 5, notes: '' });
        loadSymptoms();
        loadTrends();
      }
    } catch (error) {
      toast.error('Failed to log symptom');
    }
  };

  const handleExportPDF = async () => {
    try {
      const response = await api.get('/symptoms/export/pdf', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `symptoms-report-${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentElement?.removeChild(link);
      toast.success('Report downloaded');
    } catch (error) {
      toast.error('Failed to export report');
    }
  };

  const currentCondition = conditions.find((c) => c.id === selectedCondition);
  const symptomsForCondition = currentCondition?.symptoms || [];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
          <Activity className="text-teal-600" size={36} />
          Symptom Tracking
        </h1>
        <p className="text-gray-600 mt-2">Monitor your health and track symptoms over time</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {(['log', 'history', 'trends', 'export'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              activeTab === tab
                ? 'bg-teal-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Log Symptom Tab */}
      {activeTab === 'log' && (
        <div className="bg-white rounded-2xl shadow-md p-6 max-w-2xl">
          <h2 className="text-2xl font-bold mb-6">Log a Symptom</h2>

          {/* Condition Selector */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Health Condition
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {conditions.map((cond) => (
                <button
                  key={cond.id}
                  onClick={() => {
                    setSelectedCondition(cond.id);
                    setFormData({ ...formData, symptomType: '' });
                  }}
                  className={`px-4 py-3 rounded-lg font-medium transition ${
                    selectedCondition === cond.id
                      ? 'bg-teal-100 text-teal-700 border-2 border-teal-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cond.name}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddSymptom} className="space-y-6">
            {/* Symptom Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Symptom Type
              </label>
              <select
                value={formData.symptomType}
                onChange={(e) => setFormData({ ...formData, symptomType: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="">Select a symptom...</option>
                {symptomsForCondition.map((symptom) => (
                  <option key={symptom} value={symptom}>
                    {symptom}
                  </option>
                ))}
              </select>
            </div>

            {/* Severity Slider */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Severity: <span className="text-teal-600">{formData.severity}/10</span>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-teal-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>Mild</span>
                <span>Moderate</span>
                <span>Severe</span>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Additional Notes (Optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Describe when it started, what makes it better/worse..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 resize-none"
                rows={4}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-teal-600 text-white py-3 rounded-lg font-semibold hover:bg-teal-700 transition flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Log Symptom
            </button>
          </form>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-2xl font-bold mb-6">Symptom History</h2>

          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : symptoms.length === 0 ? (
            <div className="text-center py-12">
              <Activity size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-600">No symptoms logged yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {symptoms.map((symptom) => (
                <div
                  key={symptom.id}
                  className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{symptom.symptomType}</h3>
                      <p className="text-sm text-gray-600">{symptom.condition}</p>
                    </div>
                    <div className="text-right">
                      <div
                        className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                          symptom.severity >= 7
                            ? 'bg-red-100 text-red-700'
                            : symptom.severity >= 4
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {symptom.severity}/10
                      </div>
                    </div>
                  </div>
                  {symptom.notes && <p className="text-sm text-gray-700 mb-2">{symptom.notes}</p>}
                  <p className="text-xs text-gray-500">
                    {new Date(symptom.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Trends Tab */}
      {activeTab === 'trends' && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Symptom Trends</h2>
            <select
              value={trendPeriod}
              onChange={(e) => setTrendPeriod(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
          </div>

          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : trendData.length === 0 ? (
            <div className="text-center py-12">
              <TrendingUp size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-600">No trend data available yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 10]} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="severity"
                  stroke="#14b8a6"
                  strokeWidth={2}
                  dot={{ fill: '#14b8a6', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {/* Export Tab */}
      {activeTab === 'export' && (
        <div className="bg-white rounded-2xl shadow-md p-6 max-w-2xl">
          <h2 className="text-2xl font-bold mb-6">Export Report</h2>
          <div className="p-8 bg-gradient-to-br from-teal-50 to-blue-50 rounded-lg border-2 border-dashed border-teal-300 text-center">
            <Download size={48} className="mx-auto text-teal-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Download Symptom Report</h3>
            <p className="text-gray-600 mb-6">
              Generate a comprehensive PDF report of your symptom logs, trends, and health summary.
            </p>
            <button
              onClick={handleExportPDF}
              className="bg-teal-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-teal-700 transition inline-flex items-center gap-2"
            >
              <Download size={20} />
              Download PDF Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
