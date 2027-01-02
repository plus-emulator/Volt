import type { ReviewedChat } from '@volt/world';

const LINE_PATTERN = /^(\d{4})-(\d\d)-(\d\d)-(\d\d)-(\d\d)-(\d\d);(\d+);(.*)$/s;

const readLine = (line: string) => {
  const [, year, month, day, hours, minutes, seconds, speakerNumber, text] = LINE_PATTERN.exec(line) ?? [];
  if (text === undefined) return [];
  const saidAt = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hours),
    Number(minutes),
    Number(seconds),
  );
  return [{ saidAt, speakerNumber: Number(speakerNumber), text }];
};

export const readReviewedChat = (record: string): ReviewedChat => {
  const lines = record.split('\r').flatMap(readLine);
  const speeches: { speakerNumber: number; text: string }[] = [];
  for (const { speakerNumber, text } of lines) {
    const latest = speeches.at(-1);
    if (latest?.speakerNumber === speakerNumber) latest.text += `\n${text}`;
    else speeches.push({ speakerNumber, text });
  }
  return { happenedAt: lines[0]?.saidAt ?? Date.now(), speeches };
};
