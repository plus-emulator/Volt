export const loadMessageTexts = async (url: string): Promise<ReadonlyMap<string, string>> => {
  const lines = (await (await fetch(url)).text()).split('\n');
  return new Map(
    lines.map((line) => {
      const separator = line.indexOf('\t');
      return [line.slice(0, separator), line.slice(separator + 1)];
    }),
  );
};
