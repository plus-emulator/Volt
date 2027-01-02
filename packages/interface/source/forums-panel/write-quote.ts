import type { ForumMessage } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';
import { describeMessageAge } from '../describe-message-age.ts';

const QUOTE_SIGN = /^> ?/;

export const splitLines = (text: string): readonly string[] => text.split(/\r\n|\r|\n/);

export const readQuotedLine = (line: string): string | undefined =>
  QUOTE_SIGN.test(line) ? line.replace(QUOTE_SIGN, '') : undefined;

export const writeQuote = (readText: TextReader, { authorName, sentAt, text }: ForumMessage): string => {
  const lines = splitLines(text);
  const quoted = lines.flatMap((line, position) => {
    if (readQuotedLine(line) === undefined) return line;
    const isFirst = position === 0 || readQuotedLine(lines[position - 1] ?? '') === undefined;
    return isFirst ? readText('groupforum.compose.skipped_quote') : [];
  });
  const heading = readText('groupforum.compose.reply_template', {
    author_name: authorName,
    creation_time: describeMessageAge(readText, sentAt),
  });
  return [heading, ...quoted.map((line) => `> ${line}`)].join('\n');
};
