import React, { useEffect, useState } from 'react';
import { Pill, Plus, Search, Filter } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';
import MedicationCard from '../components/medications/MedicationCard';
import AddMedicationForm, { MedicationFormData } from '../components/medications/AddMedicationForm';
import AdherenceCalendar from '../components/medications/AdherenceCalendar';

export default function MedicationsPage() {
  const [medications, setMedications] = useState<any[]>([]);
  const [adherenceLogs, setAdherenceLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMed, setEditingMed] = useState<any | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [activeTab, setActiveTab] = useState<'list' | 'calendar'>('list');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [medRes, adhRes] = await Promise.all([
        api.get('/medications'),
        api.get('/adherence/calendar').catch(() => ({ data: { success: false, data: [] } })),
      ]);
      if (medRes.data.success) setMedications(medRes.data.data);
      if (adhRes.data.success) setAdherenceLogs(adhRes.data.data || []);
    } catch (error) {
      toast.error('Failed to load medications');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (data: MedicationFormData) => {
    try {
      const res = await api.post('/medications', data);
      if (res.data.success) {
        setMedications(prev => [...prev, res.data.data]);
        setShowForm(false);
        toast.success('Medication added!');
      }
    } catch (error) {
      toast.error('Failed to add medication');
    }
  };

  const handleEdit = (med: any) => {
    setEditingMed(med);
    setShowForm(true);
  };

  const handleUpdate = async (data: MedicationFormData) => {
    if (!editingMed) return;
    try {
      const res = await api.put(`/medications/${editingMed.id}`, data);
      if (res.data.success) {
        setMedications(prev =>
          prev.map(m => (m.id === editingMed.id ? res.data.data : m))
        );
        setShowForm(false);
        setEditingMed(null);
        toast.success('Medication updated!');
      }
    } catch (error) {
      toast.error('Failed to update medication');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this medication?')) return;
    try {
      await api.delete(`/medications/${id}`);
      setMedications(prev => prev.filter(m => m.id !== id));
      toast.success('Medication removed');
    } catch (error) {
      toast.error('Failed to delete medication');
    }
  };

  const handlePause = async (id: string) => {
    try {
      await api.post(`/medications/${id}/pause`);
      setMedications(prev =>
        prev.map(m => (m.id === id ? { ...m, isActive: false, is_active: false } : m))
      );
      toast.success('Medication paused');
    } catch (error) {
      toast.error('Failed to pause medication');
    }
  };

  const handleResume = async (id: string) => {
    try {
      await api.post(`/medications/${id}/resume`);
      setMedications(prev =>
        prev.map(m => (m.id === id ? { ...m, isActive: true, is_active: true } : m))
      );
      toast.success('Medication resumed');
    } catch (error) {
      toast.error('Failed to resume medication');
    }
  };

  const handleTake = async (id: string) => {
    try {
      await api.post('/adherence/log', {
        medicationId: id,
        status: 'taken',
        takenAt: new Date().toISOString(),
      });
      toast.success('Dose logged! ✅');
    } catch (error) {
      toast.error('Failed to log dose');
    }
  };

  // Normalize API response keys
  const normalizedMeds = medications.map(m => ({
    ...m,
    isActive: m.isActive ?? m.is_active ?? true,
    timesOfDay: m.timesOfDay ?? m.times_of_day ?? [],
  }));

  const filteredMeds = normalizedMeds
    .filter(m => {
      if (filter === 'active') return m.isActive;
      if (filter === 'paused') return !m.isActive;
      return true;
    })
    .filter(m =>
      m.name.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
            <Pill className="text-teal-600" size={36} />
            Medications
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your medications and track adherence
          </p>
        </div>
        <button
          onClick={() => { setEditingMed(null); setShowForm(true); }}
          className="px-6 py-3 bg-teal-600 text-white font-medium rounded-xl hover:bg-teal-700 transition flex items-center gap-2 self-start"
        >
          <Plus size={20} /> Add Medication
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('list')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'list' ? 'bg-teal-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          💊 Medication List
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'calendar' ? 'bg-teal-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          📅 Adherence Calendar
        </button>
      </div>

      {activeTab === 'list' && (
        <>
          {/* Search & Filter */}
          <div className="flex gap-3 mb-6 flex-wrap">
            <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medications..."
                className="flex-1 outline-none text-sm"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'active', 'paused'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                    filter === f
                      ? 'bg-teal-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Medications Grid */}
          {loading ? (
            <div className="text-center py-16">
              <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Loading medications...</p>
            </div>
          ) : filteredMeds.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
              <Pill className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="font-semibold text-gray-600 text-lg">No Medications Found</h3>
              <p className="text-gray-400 text-sm mt-1">
                {search ? 'Try a different search term' : 'Add your first medication to get started!'}
              </p>
              {!search && (
                <button
                  onClick={() => { setEditingMed(null); setShowForm(true); }}
                  className="mt-4 px-6 py-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 font-medium"
                >
                  <Plus size={18} className="inline mr-1" /> Add Medication
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMeds.map(med => (
                <MedicationCard
                  key={med.id}
                  medication={med}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onPause={handlePause}
                  onResume={handleResume}
                  onTake={handleTake}
                />
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'calendar' && (
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <AdherenceCalendar logs={adherenceLogs} days={30} />
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <AddMedicationForm
          onSubmit={editingMed ? handleUpdate : handleAdd}
          onClose={() => { setShowForm(false); setEditingMed(null); }}
          initialData={editingMed ? {
            name: editingMed.name,
            dosage: editingMed.dosage,
            unit: editingMed.unit,
            frequency: editingMed.frequency,
            timesOfDay: editingMed.timesOfDay || editingMed.times_of_day || ['08:00'],
            startDate: editingMed.startDate || editingMed.start_date || new Date().toISOString().split('T')[0],
            endDate: editingMed.endDate || editingMed.end_date || '',
            notes: editingMed.notes || '',
          } : undefined}
        />
      )}
    </div>
  );
}
