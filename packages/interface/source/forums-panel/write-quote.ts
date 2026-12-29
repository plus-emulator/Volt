import type { ForumMessage } from '@volt/world';

export const QUOTE_SIGN = '> ';

export const splitLines = (text: string): readonly string[] => text.split(/\r\n|\r|\n/);

export const writeQuote = ({ authorName, text }: ForumMessage): string => {
  const ownLines = splitLines(text).filter((line) => !line.startsWith(QUOTE_SIGN));
  return `${[`${authorName}:`, ...ownLines].map((line) => `${QUOTE_SIGN}${line}`).join('\n')}\n`;
};
