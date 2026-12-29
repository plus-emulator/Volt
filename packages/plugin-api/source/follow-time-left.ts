import { type Accessor, createSignal, onCleanup } from 'solid-js';

const REFRESH_MILLISECONDS = 30_000;
const MILLISECONDS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

const writeDuration = (minutes: number): string => {
  const hours = Math.trunc(minutes / MINUTES_PER_HOUR);
  if (hours > HOURS_PER_DAY) return `${Math.trunc(hours / HOURS_PER_DAY)} d ${hours % HOURS_PER_DAY} h`;
  return hours > 0 ? `${hours} h ${minutes % MINUTES_PER_HOUR} min` : `${minutes} min`;
};

export const followTimeLeft = (readEnd: () => string): Accessor<string | undefined> => {
  const [now, setNow] = createSignal(Date.now());
  const timer = setInterval(() => setNow(Date.now()), REFRESH_MILLISECONDS);
  onCleanup(() => clearInterval(timer));
  return () => {
    const minutes = Math.ceil((Date.parse(readEnd()) - now()) / MILLISECONDS_PER_MINUTE);
    return minutes > 0 ? writeDuration(minutes) : undefined;
  };
};
