const SECONDS_PER_MINUTE = 60;

export const writeDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  const hours = Math.floor(minutes / SECONDS_PER_MINUTE);
  const parts = hours > 0 ? [hours, minutes % SECONDS_PER_MINUTE] : [minutes];
  return [...parts, seconds % SECONDS_PER_MINUTE].map((part) => String(part).padStart(2, '0')).join(':');
};
