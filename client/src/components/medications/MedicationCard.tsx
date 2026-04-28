import React from 'react';
import { Medication } from '../../types';
import { Pill, Pause, Play, Trash2, Edit2, Clock } from 'lucide-react';

interface Props {
  medication: Medication;
  onEdit?: (med: Medication) => void;
  onDelete?: (id: string) => void;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onTake?: (id: string) => void;
}

export default function MedicationCard({
  medication,
  onEdit,
  onDelete,
  onPause,
  onResume,
  onTake,
}: Props) {
  const nextDoseTime = medication.timesOfDay?.[0] || 'N/A';

  return (
    <div className="bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition border border-gray-100 group">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
            <Pill className="text-teal-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">{medication.name}</h3>
            <p className="text-sm text-gray-500">
              {medication.dosage} {medication.unit} • {medication.frequency.replace(/_/g, ' ')}
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            medication.isActive
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-amber-100 text-amber-700'
          }`}
        >
          {medication.isActive ? 'Active' : 'Paused'}
        </span>
      </div>

      {/* Schedule info */}
      <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
        <Clock size={14} />
        <span>Next dose: {nextDoseTime}</span>
        {medication.timesOfDay.length > 1 && (
          <span className="text-gray-400">
            (+{medication.timesOfDay.length - 1} more)
          </span>
        )}
      </div>

      {medication.notes && (
        <p className="mt-2 text-sm text-gray-500 bg-gray-50 rounded-lg p-2">
          📝 {medication.notes}
        </p>
      )}

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {onTake && medication.isActive && (
          <button
            onClick={() => onTake(medication.id)}
            className="px-3 py-1.5 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700 transition"
          >
            ✅ Take Now
          </button>
        )}
        {onEdit && (
          <button
            onClick={() => onEdit(medication)}
            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
            aria-label="Edit medication"
          >
            <Edit2 size={16} />
          </button>
        )}
        {medication.isActive && onPause && (
          <button
            onClick={() => onPause(medication.id)}
            className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
            aria-label="Pause medication"
          >
            <Pause size={16} />
          </button>
        )}
        {!medication.isActive && onResume && (
          <button
            onClick={() => onResume(medication.id)}
            className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
            aria-label="Resume medication"
          >
            <Play size={16} />
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => onDelete(medication.id)}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
            aria-label="Delete medication"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
