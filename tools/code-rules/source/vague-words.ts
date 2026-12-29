const VAGUE_WORD = /^(?:misc|stuff|te?mps?|utils?|utility|utilities)$|(?:data|helper|info|manager)s?$/;
const HABBO_FILES = new Set(['gamedata', 'productdata']);

const splitIntoWords = (name: string): readonly string[] =>
  name
    .replaceAll(/([a-z\d])([A-Z])/g, '$1 $2')
    .replaceAll(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z]+/);

export const findVagueWord = (name: string): string | undefined =>
  splitIntoWords(name).find((word) => VAGUE_WORD.test(word) && !HABBO_FILES.has(word));
