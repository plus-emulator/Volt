const SECONDS_PER_UNIT = [
  ['years', 31_536_000],
  ['months', 2_592_000],
  ['days', 86_400],
  ['hours', 3600],
  ['minutes', 60],
] as const;
const FEWEST_UNITS = 3;

type TimeForm = '' | '.short' | '.ago';
type TimeUnit = ReturnType<typeof measureAge>['unit'];
type TimeReader<Form extends TimeForm> = (
  key: `friendlytime.${TimeUnit}${Form}`,
  values: { readonly amount: number },
) => string;

export const measureAge = (seconds: number, fewestUnits: number) => {
  const [unit, secondsPerUnit] =
    SECONDS_PER_UNIT.find(([, duration]) => seconds > fewestUnits * duration) ?? (['seconds', 1] as const);
  return { unit, amount: Math.round(seconds / secondsPerUnit) };
};

export const describeTimeSpan = <Form extends TimeForm>(
  readText: TimeReader<Form>,
  seconds: number,
  form: Form,
): string => {
  const { amount, unit } = measureAge(seconds, FEWEST_UNITS);
  return readText(`friendlytime.${unit}${form}`, { amount });
};
