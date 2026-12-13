export const APP_TIMEZONE = 'Asia/Kolkata';

export const ORDER_CUTOFF = '10:00';

export function getISTDateTime(
  date: Date = new Date()
) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  });

  const parts = formatter.formatToParts(date);

  const getPart = (type: string) =>
    parts.find(part => part.type === type)?.value || '';

  return {
    date: `${getPart('year')}-${getPart('month')}-${getPart('day')}`,
    time: `${getPart('hour')}:${getPart('minute')}:${getPart('second')}`,
    hour: Number(getPart('hour')),
    minute: Number(getPart('minute')),
    second: Number(getPart('second'))
  };
}

export function getTodayIST(): string {
  return getISTDateTime().date;
}

export function isBeforeCutoff(
  date: Date = new Date()
): boolean {
  const { hour, minute } = getISTDateTime(date);

  const currentMinutes = hour * 60 + minute;

  const [cutoffHour, cutoffMinute] =
    ORDER_CUTOFF.split(':').map(Number);

  const cutoffMinutes =
    cutoffHour * 60 + cutoffMinute;

  return currentMinutes < cutoffMinutes;
}

export function getDemoDateTime(time: string): Date {
  const today = getTodayIST();

  return new Date(`${today}T${time}:00+05:30`);
}

export function toMySQLDateTime(date: Date): string {
  return date.toISOString()
    .slice(0, 23)
    .replace('T', ' ');
}