import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { format, subDays } from 'date-fns';
import { SymptomLog } from '../../types';

interface Props {
  logs: SymptomLog[];
  symptomName?: string;
  days?: number;
}

export default function SymptomChart({ logs, symptomName, days = 30 }: Props) {
  const chartData = useMemo(() => {
    const today = new Date();
    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(today, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayLogs = logs.filter(
        (l) => format(new Date(l.loggedAt), 'yyyy-MM-dd') === dateStr
      );

      if (symptomName) {
        // Single symptom view
        const symptomEntries = dayLogs
          .flatMap((l) => l.symptoms)
          .filter((s) => s.name === symptomName);
        const avgSeverity =
          symptomEntries.length > 0
            ? symptomEntries.reduce((sum, s) => sum + s.severity, 0) / symptomEntries.length
            : null;

        data.push({
          date: format(date, 'MMM d'),
          severity: avgSeverity,
        });
      } else {
        // All symptoms average
        const allSymptoms = dayLogs.flatMap((l) => l.symptoms);
        const avgSeverity =
          allSymptoms.length > 0
            ? allSymptoms.reduce((sum, s) => sum + s.severity, 0) / allSymptoms.length
            : null;

        data.push({
          date: format(date, 'MMM d'),
          severity: avgSeverity !== null ? parseFloat(avgSeverity.toFixed(1)) : null,
        });
      }
    }

    return data;
  }, [logs, symptomName, days]);

  const getSeverityColor = (value: number) => {
    if (value <= 3) return '#10b981';
    if (value <= 6) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md">
      <h3 className="font-semibold text-gray-900 mb-1">
        {symptomName || 'Overall'} Severity Trend
      </h3>
      <p className="text-sm text-gray-500 mb-4">Last {days} days</p>

      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="severityGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={[0, 10]}
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              border: 'none',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
            formatter={(value: any) => [value ? `${value}/10` : 'No data', 'Severity']}
          />
          <Area
            type="monotone"
            dataKey="severity"
            stroke="#0d9488"
            strokeWidth={2}
            fill="url(#severityGradient)"
            connectNulls={false}
            dot={{ fill: '#0d9488', r: 3 }}
            activeDot={{ r: 5, fill: '#0d9488' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
