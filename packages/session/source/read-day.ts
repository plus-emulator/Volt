const DAY = /^(\d\d)[/-](\d\d)[/-](\d{4})$/;
const UNKNOWN_DAYS: ReadonlySet<string> = new Set(['01/01/1970', '01-01-1970']);

export const readDay = (text: string): Date | undefined => {
  const [, day, month, year] = DAY.exec(text) ?? [];
  if (year === undefined || UNKNOWN_DAYS.has(text)) return undefined;
  return new Date(Number(year), Number(month) - 1, Number(day));
};
