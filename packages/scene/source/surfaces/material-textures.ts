import { type JsonObject, readObjects, readText } from '../json-object.ts';
import type { WallSide } from './wall-runs.ts';

const findById = (entries: unknown, id: unknown): JsonObject =>
  readObjects(entries).find((entry) => entry['id'] === id) ?? {};

export const readFirst = (entries: unknown): JsonObject => readObjects(entries)[0] ?? {};

export const nameSides = (bitmaps: unknown): Readonly<Record<WallSide, string>> => {
  const [west = '', north = west] = readObjects(bitmaps).map(({ assetName }) => readText(assetName, ''));
  return { west, north };
};

export const findTextureNames = (
  { materials, textures }: JsonObject,
  materialId: unknown,
): Readonly<Record<WallSide, string>> => {
  const matrix = readFirst(findById(materials, materialId)['matrices']);
  const cell = readFirst(readFirst(matrix['columns'])['cells']);
  return nameSides(findById(textures, cell['textureId'])['bitmaps']);
};
