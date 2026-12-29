import type { JsonObject } from './read-json.ts';

const SECTION_SEPARATOR = '\f';

const listNames = (texts: JsonObject, prefix: string): readonly string[] => {
  const names: string[] = [];
  for (const [key, text] of Object.entries(texts)) {
    const number = key.startsWith(prefix) ? Number(key.slice(prefix.length)) : Number.NaN;
    const name = String(text).replaceAll(/[\s|]+/g, ' ');
    if (Number.isInteger(number)) names[number] = name.trim();
  }
  return Array.from(names, (name: string | undefined) => name ?? '');
};

export const packPetTitles = (texts: JsonObject): string => {
  const pets = listNames(texts, 'pet.type.').map((title, typeId) =>
    [title, ...listNames(texts, `pet.breed.${typeId}.`)].join('|'),
  );
  return [pets.join('\n'), listNames(texts, 'pet.command.').join('\n')].join(SECTION_SEPARATOR);
};
