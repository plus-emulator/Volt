import { checkFileName } from './check-file-name.ts';
import { type JsonObject, readObjects } from './read-json.ts';

const UNDECORATED_ID = '0.0';
const DEFAULT_ID = 'default';

const collectTexts = (value: unknown): readonly string[] => {
  if (typeof value === 'string') return [value];
  return typeof value === 'object' && value !== null ? Object.values(value).flatMap(collectTexts) : [];
};

export const splitLandscapes = (landscapeRules: JsonObject, assets: JsonObject): ReadonlyMap<string, JsonObject> => {
  const describe = (plane: JsonObject): JsonObject => {
    const pickNamed = (entries: unknown, users: unknown): readonly JsonObject[] => {
      const names = new Set(collectTexts(users));
      return readObjects(entries).filter(({ id }) => names.has(String(id)));
    };
    const materials = pickNamed(landscapeRules['materials'], plane);
    const textures = pickNamed(landscapeRules['textures'], materials);
    const assetNames = new Set(collectTexts([plane, textures]));
    return {
      assets: Object.fromEntries(Object.entries(assets).filter(([name]) => assetNames.has(name))),
      landscapeData: { planes: [plane], materials, textures },
    };
  };
  const landscapes = new Map(
    readObjects(landscapeRules['planes']).map((plane) => [checkFileName(String(plane['id'])), describe(plane)]),
  );
  const defaultLandscape = landscapes.get(DEFAULT_ID);
  return defaultLandscape ? landscapes.set(UNDECORATED_ID, defaultLandscape) : landscapes;
};
