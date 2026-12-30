import type { CalendarShownPacket } from '@volt/protocol';
import type { Calendar } from '@volt/world';

const MOST_DAYS = 366;

const keepWithin = (value: number, largest: number): number => Math.min(Math.max(value, 0), largest);

export const readCalendar = ({ dayCount, missedDays, name, openedDays, today }: CalendarShownPacket): Calendar => {
  const days = keepWithin(dayCount, MOST_DAYS);
  const isDay = (day: number): boolean => day >= 0 && day < days;
  return {
    name,
    dayCount: days,
    today: keepWithin(today, Math.max(days - 1, 0)),
    openedDays: new Set(openedDays.filter(isDay)),
    missedDays: new Set(missedDays.filter(isDay)),
  };
};
