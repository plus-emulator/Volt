import type { SpriteImage } from '@volt/scene';

export const paintPet = async (layers: readonly SpriteImage[] = []): Promise<ImageData | undefined> =>
  (await import('./paint-layers.ts')).paintLayers(layers)?.picture;
