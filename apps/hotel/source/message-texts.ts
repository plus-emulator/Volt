import { loadText } from './load-text.ts';

export const loadMessageTexts = async (url: string): Promise<ReadonlyMap<string, string>> => {
  const lines = (await loadText(url)).split('\n');
  return new Map(
    lines.map((line) => {
      const separator = line.indexOf('\t');
      return [line.slice(0, separator), line.slice(separator + 1)];
    }),
  );
};
