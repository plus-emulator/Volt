const DATE_TIME = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'medium' });

export const writeDateTime = (moment: number): string => DATE_TIME.format(moment);
