import { readObject } from './read-json.ts';

export const nameFrame = (assetName: string, asset: unknown): string => {
  const { source } = readObject(asset);
  return typeof source === 'string' ? source : assetName;
};
