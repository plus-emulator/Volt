const MINUTES_PER_UNIT = [
  ['day', 1440],
  ['hour', 60],
  ['minute', 1],
] as const;

export const describeDuration = (minutes: number): string => {
  const [unit, minutesPerUnit] = MINUTES_PER_UNIT.find(([, duration]) => minutes >= duration) ?? ['minute', 1];
  return new Intl.NumberFormat(undefined, { style: 'unit', unit, unitDisplay: 'long' }).format(
    Math.max(1, Math.ceil(minutes / minutesPerUnit)),
  );
};
