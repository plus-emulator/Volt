import { type JsonObject, listFurnitureTypes } from './read-json.ts';

const choosePosture = ({ canlayon, cansiton, canstandon }: JsonObject): string => {
  if (cansiton === true) return '|sit';
  if (canlayon === true) return '|lay';
  return canstandon === true ? '|stand' : '';
};

const packNames = (section: unknown): string => {
  const entries = listFurnitureTypes(section);
  return entries
    .map((entry, position) => {
      const step = Number(entry['id']) - Number(entries[position - 1]?.['id'] ?? 0);
      return `${step === 1 ? '' : step}|${String(entry['classname'])}${choosePosture(entry)}`;
    })
    .join('\n');
};

export const packFurnitureNames = ({ roomitemtypes, wallitemtypes }: JsonObject): string =>
  `${packNames(roomitemtypes)}\n\n${packNames(wallitemtypes)}`;
