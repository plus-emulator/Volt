const UNITS = [
  ['years', 31_536_000],
  ['days', 86_400],
  ['hours', 3600],
  ['mins', 60],
] as const;

export const describeStaffAge = (seconds: number): string => {
  const [unit, secondsPerUnit] = UNITS.find(([, duration]) => seconds >= 2 * duration) ?? ['secs', 1];
  return `${Math.round(seconds / secondsPerUnit)} ${unit} ago`;
};
