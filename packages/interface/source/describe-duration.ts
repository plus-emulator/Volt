const createUnitFormat = (unit: 'day' | 'hour' | 'minute'): Intl.NumberFormat =>
  new Intl.NumberFormat(undefined, { style: 'unit', unit, unitDisplay: 'long' });

const MINUTE_FORMAT = createUnitFormat('minute');

const MINUTES_PER_UNIT = [
  [createUnitFormat('day'), 1440],
  [createUnitFormat('hour'), 60],
  [MINUTE_FORMAT, 1],
] as const;

export const describeDuration = (minutes: number): string => {
  const [format, minutesPerUnit] = MINUTES_PER_UNIT.find(([, duration]) => minutes >= duration) ?? [MINUTE_FORMAT, 1];
  return format.format(Math.max(1, Math.ceil(minutes / minutesPerUnit)));
};
