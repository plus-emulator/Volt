export const LONGEST_MESSAGE = 4000;
const REPLY_ROOM = 500;
const SHORTEST_QUOTE = 100;
const HALF_EMOJI_AT_END = /\p{Surrogate}$/u;

export const addQuote = (written: string, quote: string): string => {
  const start = written && `${written}\n\n`;
  const room = LONGEST_MESSAGE - REPLY_ROOM - start.length;
  if (quote.length <= room) return `${start}${quote}\n\n`;
  if (room < SHORTEST_QUOTE) return written;
  return `${start}${quote.slice(0, room).replace(HALF_EMOJI_AT_END, '')}…\n\n`;
};
