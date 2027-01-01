export const LONGEST_MESSAGE = 4000;
const REPLY_ROOM = 500;
const SHORTEST_QUOTE = 100;

export const addQuote = (written: string, quote: string): string => {
  const start = written && `${written}\n\n`;
  const room = LONGEST_MESSAGE - REPLY_ROOM - start.length;
  if (quote.length <= room) return `${start}${quote}\n\n`;
  return room < SHORTEST_QUOTE ? written : `${start}${quote.slice(0, room)}…\n\n`;
};
