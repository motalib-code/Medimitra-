import { format, parseISO, formatDistanceToNow } from 'date-fns';

export function formatDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'MMM d, yyyy');
}

export function formatTime(time: string | Date): string {
  const dateObj = typeof time === 'string' ? parseISO(time) : time;
  return format(dateObj, 'HH:mm');
}

export function formatDateTime(dateTime: string | Date): string {
  const dateObj = typeof dateTime === 'string' ? parseISO(dateTime) : dateTime;
  return format(dateObj, 'MMM d, yyyy HH:mm');
}

export function getRelativeTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true });
}

export function formatMedicationTime(times: string[]): string {
  if (!times || times.length === 0) return 'Not scheduled';
  if (times.length === 1) return times[0];
  return times.join(', ');
}

export function formatAdherencePercentage(taken: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((taken / total) * 100);
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function getMoodEmoji(score: number): string {
  const emojis: { [key: number]: string } = {
    1: '😢',
    2: '😞',
    3: '😐',
    4: '🙂',
    5: '😄'
  };
  return emojis[score] || '😐';
}

export function getSeverityColor(severity: number): string {
  if (severity <= 3) return 'green';
  if (severity <= 6) return 'yellow';
  return 'red';
}

export function getSeverityLabel(severity: number): string {
  if (severity <= 2) return 'Mild';
  if (severity <= 4) return 'Moderate';
  if (severity <= 6) return 'Moderate-Severe';
  return 'Severe';
}

export function getFrequencyLabel(frequency: string): string {
  const labels: { [key: string]: string } = {
    'once_daily': 'Once daily',
    'twice_daily': 'Twice daily',
    'three_times_daily': 'Three times daily',
    'four_times_daily': 'Four times daily',
    'every_6_hours': 'Every 6 hours',
    'every_8_hours': 'Every 8 hours',
    'every_12_hours': 'Every 12 hours',
    'as_needed': 'As needed'
  };
  return labels[frequency] || frequency;
}
