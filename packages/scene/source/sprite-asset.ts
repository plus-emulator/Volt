import { type JsonObject, readNumber, readObject, readText } from './json-object.ts';
import type { Frame, PixelSheet } from './sprite.ts';

export interface ArtBundle {
  readonly description: unknown;
  readonly sheet: PixelSheet | undefined;
}

export interface SpriteAsset {
  readonly frame: Frame;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly isFlipped: boolean;
  readonly hasPalette: boolean;
}

interface TrimmedFrame {
  readonly frame: Frame;
  readonly trimmedLeft: number;
  readonly trimmedTop: number;
}

const readFrames = (bundleName: string, sheet: PixelSheet, spritesheet: unknown): ReadonlyMap<string, TrimmedFrame> =>
  new Map(
    Object.entries(readObject(readObject(spritesheet)['frames'])).map(([name, entry]) => {
      const { frame, spriteSourceSize } = readObject(entry);
      const { h, w, x, y } = readObject(frame);
      const { x: trimmedLeft, y: trimmedTop } = readObject(spriteSourceSize);
      return [
        name.replace(`${bundleName}_`, ''),
        {
          frame: {
            sheet,
            x: readNumber(x, 0),
            y: readNumber(y, 0),
            width: readNumber(w, 0),
            height: readNumber(h, 0),
          },
          trimmedLeft: readNumber(trimmedLeft, 0),
          trimmedTop: readNumber(trimmedTop, 0),
        },
      ];
    }),
  );

const readSpriteAsset = (
  { flipH, usesPalette, x, y }: JsonObject,
  { frame, trimmedLeft, trimmedTop }: TrimmedFrame,
): SpriteAsset => {
  const isFlipped = flipH === true;
  const left = readNumber(x, 0);
  return {
    frame,
    offsetX: isFlipped ? left - trimmedLeft - frame.width : trimmedLeft - left,
    offsetY: trimmedTop - readNumber(y, 0),
    isFlipped,
    hasPalette: usesPalette === true,
  };
};

const addAliases = (spriteAssets: Map<string, SpriteAsset>, aliases: unknown): void => {
  for (const [name, entry] of Object.entries(readObject(aliases))) {
    const { flipH, link } = readObject(entry);
    const asset = spriteAssets.get(readText(link, ''));
    if (asset && !spriteAssets.has(name)) {
      spriteAssets.set(name, { ...asset, isFlipped: asset.isFlipped !== (flipH === true) });
    }
  }
};

export const readSpriteAssets = (
  bundleName: string,
  { description, sheet }: ArtBundle,
): ReadonlyMap<string, SpriteAsset> => {
  const spriteAssets = new Map<string, SpriteAsset>();
  if (!sheet) return spriteAssets;
  const { aliases, assets, spritesheet } = readObject(description);
  const frames = readFrames(bundleName, sheet, spritesheet);
  for (const [name, value] of Object.entries(readObject(assets))) {
    const entry = readObject(value);
    const trimmedFrame = frames.get(readText(entry['source'], name));
    if (trimmedFrame) spriteAssets.set(name, readSpriteAsset(entry, trimmedFrame));
  }
  addAliases(spriteAssets, aliases);
  return spriteAssets;
};
