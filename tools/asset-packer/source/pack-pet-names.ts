import { type JsonObject, readObjects } from './read-json.ts';

export const packPetNames = ({ pets }: JsonObject): string => {
  const names: string[] = [];
  for (const { id, lib } of readObjects(pets)) names[Number(id)] = String(lib);
  return Array.from(names, (name: string | undefined) => name ?? '').join('\n');
};
