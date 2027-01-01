import { readFile } from 'node:fs/promises';

export type JsonObject = Readonly<Record<string, unknown>>;

const isJsonObject = (value: unknown): value is JsonObject => typeof value === 'object' && value !== null;

export const readObject = (value: unknown): JsonObject => (isJsonObject(value) ? value : {});

export const readObjects = (value: unknown): readonly JsonObject[] => Object.values(readObject(value)).map(readObject);

export const listFurnitureTypes = (section: unknown): readonly JsonObject[] =>
  readObjects(readObject(section)['furnitype']).toSorted((first, second) => Number(first['id']) - Number(second['id']));

const parseJson = (path: string, text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch (cause) {
    throw new Error(`${path} is not JSON`, { cause });
  }
};

export const loadJson = async (path: string): Promise<JsonObject> => {
  const content = parseJson(path, await readFile(path, 'utf8'));
  if (!isJsonObject(content) || Array.isArray(content) || Object.keys(content).length === 0) {
    throw new Error(`${path} holds no JSON object with content`);
  }
  return content;
};
