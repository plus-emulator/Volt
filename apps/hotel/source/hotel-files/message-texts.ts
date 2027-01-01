export const readMessageTexts = (text: string, separator = '\t'): ReadonlyMap<string, string> =>
  new Map(
    text.split('\n').map((line) => {
      const keyEnd = line.indexOf(separator);
      return [line.slice(0, keyEnd), line.slice(keyEnd + 1)];
    }),
  );
