import { createCountdown, useWindowTexts } from '@volt/interface';
import type { Accessor } from 'solid-js';

const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

const everyMinute = (): number => SECONDS_PER_MINUTE;

export const followTimeLeft = (readEnd: () => string): Accessor<string | undefined> => {
  const readText = useWindowTexts();
  const secondsLeft = createCountdown(() => {
    const endsAt = Date.parse(readEnd());
    return Number.isNaN(endsAt) ? undefined : endsAt - performance.timeOrigin;
  }, everyMinute);
  const writeMinutes = (amount: number): string => readText('friendlytime.minutes.short', { amount });
  const writeHours = (amount: number): string => readText('friendlytime.hours.short', { amount });
  return () => {
    const minutes = Math.ceil(secondsLeft() / SECONDS_PER_MINUTE);
    if (minutes === 0) return undefined;
    const hours = Math.floor(minutes / MINUTES_PER_HOUR);
    if (hours === 0) return writeMinutes(minutes);
    if (hours <= HOURS_PER_DAY) return `${writeHours(hours)} ${writeMinutes(minutes % MINUTES_PER_HOUR)}`;
    const days = readText('friendlytime.days.short', { amount: Math.floor(hours / HOURS_PER_DAY) });
    return `${days} ${writeHours(hours % HOURS_PER_DAY)}`;
  };
};
