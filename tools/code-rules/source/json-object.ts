import { readFileSync } from 'node:fs';

export type JsonObject = Readonly<Record<string, unknown>>;

export const isJsonObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const readJsonObject = (path: string): JsonObject => {
  const content: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isJsonObject(content)) throw new Error(`${path} is not a JSON object`);
  return content;
};

export const readStrings = (value: unknown): readonly string[] =>
  Array.isArray(value) ? value.filter((entry) => typeof entry === 'string') : [];
