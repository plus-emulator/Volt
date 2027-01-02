const UNITS = [
  { unit: 'weeks', seconds: 604_800, most: 100 },
  { unit: 'days', seconds: 86_400, most: 7 },
  { unit: 'hours', seconds: 3600, most: 24 },
  { unit: 'minutes', seconds: 60, most: 60 },
  { unit: 'seconds', seconds: 1, most: 60 },
] as const;

const SHOWN_UNITS = 3;

interface TimePart {
  readonly unit: (typeof UNITS)[number]['unit'];
  readonly amount: number;
}

export const splitTimeLeft = (secondsLeft: number): readonly TimePart[] => {
  const whole = Math.max(0, Math.floor(secondsLeft));
  const last = UNITS.length - SHOWN_UNITS;
  const longest = UNITS.findIndex(({ seconds }, position) => whole >= seconds || position === last);
  return UNITS.slice(longest, longest + SHOWN_UNITS).map(({ most, seconds, unit }) => ({
    unit,
    amount: Math.floor(whole / seconds) % most,
  }));
};
