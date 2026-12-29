import { loadText } from './load-text.ts';

export const readMessageTexts = (text: string): ReadonlyMap<string, string> =>
  new Map(
    text.split('\n').map((line) => {
      const separator = line.indexOf('\t');
      return [line.slice(0, separator), line.slice(separator + 1)];
    }),
  );

export const loadMessageTexts = async (url: string): Promise<ReadonlyMap<string, string>> =>
  readMessageTexts(await loadText(url));
