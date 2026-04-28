import React from 'react';
import { format } from 'date-fns';
import { SymptomLog } from '../../types';
import { ChevronDown, ChevronUp, Calendar } from 'lucide-react';
import { useState } from 'react';

interface Props {
  logs: SymptomLog[];
}

export default function SymptomHistory({ logs }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime()
  );

  const getSeverityColor = (severity: number) => {
    if (severity <= 3) return 'bg-emerald-100 text-emerald-700';
    if (severity <= 6) return 'bg-amber-100 text-amber-700';
    return 'bg-red-100 text-red-700';
  };

  if (sortedLogs.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
        <h3 className="font-semibold text-gray-600">No Symptom Logs Yet</h3>
        <p className="text-gray-400 text-sm mt-1">Log your first symptoms to see history</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sortedLogs.map((log) => {
        const isExpanded = expandedId === log.id;
        const avgSeverity =
          log.symptoms.reduce((sum, s) => sum + s.severity, 0) / log.symptoms.length;

        return (
          <div
            key={log.id}
            className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition"
          >
            {/* Summary row */}
            <button
              onClick={() => setExpandedId(isExpanded ? null : log.id)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <div className="flex items-center gap-3">
                <div className="text-sm text-gray-500 w-24">
                  {format(new Date(log.loggedAt), 'MMM d, yyyy')}
                </div>
                <div className="flex flex-wrap gap-1">
                  {log.symptoms.slice(0, 3).map((s, i) => (
                    <span
                      key={i}
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(s.severity)}`}
                    >
                      {s.name}
                    </span>
                  ))}
                  {log.symptoms.length > 3 && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                      +{log.symptoms.length - 3}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">
                  Avg: {avgSeverity.toFixed(1)}/10
                </span>
                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
            </button>

            {/* Expanded detail */}
            {isExpanded && (
              <div className="px-4 pb-4 border-t border-gray-50 animate-fade-in">
                <div className="space-y-2 mt-3">
                  {log.symptoms.map((s, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">{s.name}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              s.severity <= 3
                                ? 'bg-emerald-500'
                                : s.severity <= 6
                                ? 'bg-amber-500'
                                : 'bg-red-500'
                            }`}
                            style={{ width: `${s.severity * 10}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-600 w-8 text-right">
                          {s.severity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                {log.notes && (
                  <p className="mt-3 text-sm text-gray-500 bg-gray-50 rounded-lg p-3">
                    📝 {log.notes}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
