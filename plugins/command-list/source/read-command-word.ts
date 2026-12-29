const SHORTEST_WORD = 2;

export const readCommandWord = (text: string): string | undefined => {
  if (!text.startsWith(':') || /\s/.test(text)) return undefined;
  const word = text.slice(1).toLowerCase();
  return word.length >= SHORTEST_WORD ? word : undefined;
};
