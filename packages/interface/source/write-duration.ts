export const SECONDS_PER_MINUTE = 60;
export const SECONDS_PER_HOUR = 3600;
export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 1440;
export const HOURS_PER_DAY = 24;

export const writeClockPart = (amount: number): string => String(amount).padStart(2, '0');

export const writeMinutes = (seconds: number): string =>
  `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${writeClockPart(seconds % SECONDS_PER_MINUTE)}`;

export const splitSeconds = (seconds: number): readonly [number, number, number] => {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor((whole % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  return [Math.floor(whole / SECONDS_PER_HOUR), minutes, whole % SECONDS_PER_MINUTE];
};

export const writeDuration = (seconds: number): string => {
  const [hours, minutes, rest] = splitSeconds(seconds);
  return (hours > 0 ? [hours, minutes, rest] : [minutes, rest]).map(writeClockPart).join(':');
};
