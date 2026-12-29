const TIME_FORMAT = new Intl.DateTimeFormat(undefined, { timeStyle: 'short' });
const DATE_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export const describeMoment = (moment: number): string => {
  const isToday = new Date(moment).toDateString() === new Date().toDateString();
  return (isToday ? TIME_FORMAT : DATE_FORMAT).format(moment);
};
