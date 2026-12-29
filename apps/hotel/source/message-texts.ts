import { loadText } from './load-text.ts';

export const readMessageTexts = (text: string, separator = '\t'): ReadonlyMap<string, string> =>
  new Map(
    text.split('\n').map((line) => {
      const keyEnd = line.indexOf(separator);
      return [line.slice(0, keyEnd), line.slice(keyEnd + 1)];
    }),
  );

export const loadMessageTexts = async (url: string): Promise<ReadonlyMap<string, string>> =>
  readMessageTexts(await loadText(url));
