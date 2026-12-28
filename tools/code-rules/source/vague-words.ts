const VAGUE_WORDS = new Set([
  'data',
  'helper',
  'helpers',
  'info',
  'manager',
  'misc',
  'stuff',
  'temp',
  'tmp',
  'util',
  'utils',
]);

const splitIntoWords = (name: string): readonly string[] =>
  name
    .replaceAll(/([a-z\d])([A-Z])/g, '$1 $2')
    .replaceAll(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z\d]+/);

export const findVagueWord = (name: string): string | undefined =>
  splitIntoWords(name).find((word) => VAGUE_WORDS.has(word));
