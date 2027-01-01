import { checkFileName } from './check-file-name.ts';
import { nameFrame } from './name-frame.ts';
import type { SourceBundle } from './read-bundle.ts';
import { type JsonObject, readObject } from './read-json.ts';

const GARMENT_ID = /^h_[a-z\d]+_[a-z]+_([^_]+)_\d+_\d+$/i;

const pickEntries = (entries: JsonObject, names: ReadonlySet<string>): JsonObject =>
  Object.fromEntries(Object.entries(entries).filter(([name]) => names.has(name)));

const selectGarment = ({ description, name, picture }: SourceBundle, names: readonly string[]): SourceBundle => {
  const aliases = pickEntries(readObject(description['aliases']), new Set(names));
  const linkedNames = Object.values(aliases).map((alias) => String(readObject(alias)['link']));
  const assets = pickEntries(readObject(description['assets']), new Set([...names, ...linkedNames]));
  const frameNames = Object.entries(assets).map(([assetName, asset]) => `${name}_${nameFrame(assetName, asset)}`);
  const frames = pickEntries(readObject(readObject(description['spritesheet'])['frames']), new Set(frameNames));
  return { name, picture, description: { assets, aliases, spritesheet: { frames } } };
};

export const splitSharedBundle = (shared: SourceBundle): ReadonlyMap<string, SourceBundle> => {
  const { aliases, assets } = shared.description;
  const assetNames = Object.keys({ ...readObject(assets), ...readObject(aliases) });
  const namesByGarment = Map.groupBy(assetNames, (assetName) => GARMENT_ID.exec(assetName)?.[1]);
  return new Map(
    [...namesByGarment].flatMap(([id, names]) =>
      id === undefined ? [] : [[checkFileName(id), selectGarment(shared, names)]],
    ),
  );
};
