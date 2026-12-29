const DATE_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const ELAPSED_FORMAT = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

const SECONDS_PER_UNIT = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
] as const;

export const describeDate = (date: Date): string => DATE_FORMAT.format(date);

export const describeElapsed = (seconds: number): string => {
  const [unit, secondsPerUnit] = SECONDS_PER_UNIT.find(([, duration]) => seconds >= duration) ?? ['second', 1];
  return ELAPSED_FORMAT.format(-Math.trunc(seconds / secondsPerUnit), unit);
};
