import type { CalendarShownPacket } from '@volt/protocol';
import type { Calendar } from '@volt/world';
import { clamp } from './clamp.ts';

const MOST_DAYS = 366;

export const readCalendar = ({ dayCount, missedDays, name, openedDays, today }: CalendarShownPacket): Calendar => {
  const days = clamp(dayCount, 0, MOST_DAYS);
  const isDay = (day: number): boolean => day >= 0 && day < days;
  return {
    name,
    dayCount: days,
    today: clamp(today, 0, Math.max(days - 1, 0)),
    openedDays: new Set(openedDays.filter(isDay)),
    missedDays: new Set(missedDays.filter(isDay)),
  };
};
