const TIME_FORMAT = new Intl.DateTimeFormat(undefined, { timeStyle: 'short' });
const DATE_TIME_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const DATE_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const DAY_FORMAT = new Intl.DateTimeFormat('en-GB');

export const describeTime = (time: number): string => {
  const isToday = new Date(time).toDateString() === new Date().toDateString();
  return (isToday ? TIME_FORMAT : DATE_TIME_FORMAT).format(time);
};

export const describeDate = (date: Date): string => DATE_FORMAT.format(date);

export const describeDay = (date: Date): string => DAY_FORMAT.format(date);
