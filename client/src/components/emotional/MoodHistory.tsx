import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format, subDays } from 'date-fns';
import { MoodLog } from '../../types';

interface Props {
  logs: MoodLog[];
  days?: number;
}

const MOOD_EMOJIS: Record<number, string> = {
  1: '😢',
  2: '😟',
  3: '😐',
  4: '🙂',
  5: '😄',
};

export default function MoodHistory({ logs, days = 30 }: Props) {
  const chartData = useMemo(() => {
    const today = new Date();
    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(today, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayLogs = logs.filter(
        (l) => format(new Date(l.loggedAt), 'yyyy-MM-dd') === dateStr
      );

      const avgScore =
        dayLogs.length > 0
          ? dayLogs.reduce((sum, l) => sum + l.score, 0) / dayLogs.length
          : null;

      data.push({
        date: format(date, 'MMM d'),
        score: avgScore ? parseFloat(avgScore.toFixed(1)) : null,
      });
    }

    return data;
  }, [logs, days]);

  const weeklyAvg = useMemo(() => {
    const last7 = logs.filter(
      (l) => new Date(l.loggedAt) >= subDays(new Date(), 7)
    );
    if (last7.length === 0) return null;
    return (last7.reduce((sum, l) => sum + l.score, 0) / last7.length).toFixed(1);
  }, [logs]);

  const lowDays = useMemo(() => {
    return logs.filter(
      (l) =>
        l.score <= 2 && new Date(l.loggedAt) >= subDays(new Date(), 30)
    ).length;
  }, [logs]);

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-teal-600">{weeklyAvg || '—'}</p>
          <p className="text-xs text-gray-500 mt-1">Weekly Average</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-gray-900">{logs.length}</p>
          <p className="text-xs text-gray-500 mt-1">Total Check-ins</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-red-500">{lowDays}</p>
          <p className="text-xs text-gray-500 mt-1">Low Mood Days</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-md">
        <h3 className="font-semibold text-gray-900 mb-4">Mood Trend (Last {days} days)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: '#9ca3af' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={[1, 5]}
              ticks={[1, 2, 3, 4, 5]}
              tick={{ fontSize: 12, fill: '#9ca3af' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => MOOD_EMOJIS[v] || v}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              }}
              formatter={(value: any) => [
                value ? `${MOOD_EMOJIS[Math.round(value)]} ${value}/5` : 'No data',
                'Mood',
              ]}
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#0d9488"
              strokeWidth={2}
              dot={{ fill: '#0d9488', r: 3 }}
              activeDot={{ r: 5 }}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Recent entries */}
      <div className="bg-white rounded-2xl p-6 shadow-md">
        <h3 className="font-semibold text-gray-900 mb-4">Recent Entries</h3>
        {logs.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No mood entries yet</p>
        ) : (
          <div className="space-y-3">
            {[...logs]
              .sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime())
              .slice(0, 7)
              .map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{MOOD_EMOJIS[log.score]}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {format(new Date(log.loggedAt), 'MMM d, yyyy')}
                      </p>
                      {log.note && (
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                          {log.note}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-600">{log.score}/5</span>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
