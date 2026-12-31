const DATE_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const DAY_FORMAT = new Intl.DateTimeFormat('en-GB');

export const describeDate = (date: Date): string => DATE_FORMAT.format(date);

export const describeDay = (date: Date): string => DAY_FORMAT.format(date);
