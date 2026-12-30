import { MILLISECONDS_PER_SECOND } from './milliseconds-per-second.ts';

const DATE_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const DAY_FORMAT = new Intl.DateTimeFormat('en-GB');
const DISTANCE_FORMAT = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

const SECONDS_PER_UNIT = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
] as const;

const describeDistance = (seconds: number): string => {
  const [unit, secondsPerUnit] = SECONDS_PER_UNIT.find(([, duration]) => Math.abs(seconds) >= duration) ?? [
    'second',
    1,
  ];
  return DISTANCE_FORMAT.format(Math.trunc(seconds / secondsPerUnit), unit);
};

export const describeDate = (date: Date): string => DATE_FORMAT.format(date);

export const describeDay = (date: Date): string => DAY_FORMAT.format(date);

export const describeElapsed = (seconds: number): string => describeDistance(-seconds);

export const describeTimeUntil = (time: number): string =>
  describeDistance(Math.max(0, time - Date.now()) / MILLISECONDS_PER_SECOND);
