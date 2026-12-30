const SECONDS_PER_UNIT = [
  ['years', 31_536_000],
  ['months', 2_592_000],
  ['days', 86_400],
  ['hours', 3600],
  ['minutes', 60],
] as const;

export const measureAge = (seconds: number, fewestUnits = 1) => {
  const [unit, secondsPerUnit] =
    SECONDS_PER_UNIT.find(([, duration]) => seconds > fewestUnits * duration) ?? (['seconds', 1] as const);
  return { unit, amount: Math.round(seconds / secondsPerUnit) };
};
