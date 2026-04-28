import React, { useMemo } from 'react';
import { format, subDays, startOfDay, isSameDay } from 'date-fns';
import { AdherenceLog } from '../../types';

interface Props {
  logs: AdherenceLog[];
  days?: number;
}

export default function AdherenceCalendar({ logs, days = 30 }: Props) {
  const calendarData = useMemo(() => {
    const today = startOfDay(new Date());
    const result = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(today, i);
      const dayLogs = logs.filter((log) =>
        isSameDay(new Date(log.scheduledTime), date)
      );

      const total = dayLogs.length;
      const taken = dayLogs.filter((l) => l.status === 'taken').length;
      const missed = dayLogs.filter((l) => l.status === 'missed').length;

      let color = 'bg-gray-100'; // no data
      if (total > 0) {
        const rate = taken / total;
        if (rate === 1) color = 'bg-emerald-500';
        else if (rate >= 0.5) color = 'bg-amber-400';
        else color = 'bg-red-400';
      }

      result.push({
        date,
        dateStr: format(date, 'MMM d'),
        total,
        taken,
        missed,
        color,
        isToday: i === 0,
      });
    }

    return result;
  }, [logs, days]);

  return (
    <div>
      <h3 className="font-semibold text-gray-900 mb-4">Adherence Calendar (Last {days} days)</h3>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {/* Day headers */}
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i} className="text-center text-xs text-gray-400 font-medium py-1">
            {d}
          </div>
        ))}

        {/* Day cells */}
        {calendarData.map((day, idx) => (
          <div
            key={idx}
            className={`aspect-square rounded-lg flex items-center justify-center text-xs font-medium cursor-default transition-transform hover:scale-110 ${
              day.color
            } ${day.isToday ? 'ring-2 ring-teal-600 ring-offset-2' : ''} ${
              day.color === 'bg-gray-100' ? 'text-gray-400' : 'text-white'
            }`}
            title={`${day.dateStr}: ${day.taken}/${day.total} taken`}
          >
            {format(day.date, 'd')}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 justify-center">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-emerald-500" />
          <span className="text-xs text-gray-500">100%</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-amber-400" />
          <span className="text-xs text-gray-500">Partial</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-red-400" />
          <span className="text-xs text-gray-500">Missed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-gray-100" />
          <span className="text-xs text-gray-500">No Data</span>
        </div>
      </div>
    </div>
  );
}
