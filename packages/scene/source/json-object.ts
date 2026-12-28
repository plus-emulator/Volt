export type JsonObject = Readonly<Record<string, unknown>>;

const EMPTY_OBJECT: JsonObject = {};

const isJsonObject = (value: unknown): value is JsonObject => typeof value === 'object' && value !== null;

export const readObject = (value: unknown): JsonObject => (isJsonObject(value) ? value : EMPTY_OBJECT);

export const readObjects = (value: unknown): readonly JsonObject[] => Object.values(readObject(value)).map(readObject);

export const readNumber = (value: unknown, fallback: number): number => (typeof value === 'number' ? value : fallback);

export const readText = (value: unknown, fallback: string): string => (typeof value === 'string' ? value : fallback);

export const mapNumberedEntries = <Entry>(
  value: unknown,
  readEntry: (entry: JsonObject) => Entry,
): ReadonlyMap<number, Entry> =>
  new Map(
    Object.entries(readObject(value)).map(([key, entry]) => [Number.parseInt(key, 10), readEntry(readObject(entry))]),
  );
