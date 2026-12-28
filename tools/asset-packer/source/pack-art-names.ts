import { type JsonObject, readObjects } from './read-json.ts';

const packArtNames = (entries: readonly JsonObject[]): string => {
  const names: string[] = [];
  for (const { id, lib } of entries) names[Number(id)] = String(lib);
  return Array.from(names, (name: string | undefined) => name ?? '').join('\n');
};

export const packPetNames = ({ pets }: JsonObject): string => packArtNames(readObjects(pets));

export const packEffectNames = ({ effects }: JsonObject): string =>
  packArtNames(readObjects(effects).filter(({ type }) => type === 'fx'));
