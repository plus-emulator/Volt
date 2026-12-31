import { loadPicture } from '../load-picture.ts';
import type { PictureArt } from './layers.ts';

export const loadArt = async (names: readonly string[], locate: (name: string) => string): Promise<PictureArt> => {
  const layers = await Promise.all(names.map(async (name) => ({ name, layer: await loadPicture(locate(name)) })));
  return new Map(layers.flatMap(({ layer, name }) => (layer ? [[name, layer] as const] : [])));
};
