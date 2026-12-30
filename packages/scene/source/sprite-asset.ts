import { type JsonObject, readNumber, readObject, readText } from './json-object.ts';
import type { Frame } from './sprite.ts';

export interface ArtBundle {
  readonly description: unknown;
  readonly palette: Uint32Array;
  readonly colorIndexes: Uint8Array | Uint16Array | Uint32Array;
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

const readFrames = ({ colorIndexes, description, palette }: ArtBundle): ReadonlyMap<string, TrimmedFrame> => {
  const frames = new Map<string, TrimmedFrame>();
  const entries = readObject(readObject(description)['frames']);
  let frameStart = 0;
  for (const name of Object.keys(entries)) {
    const placement = readObject(entries[name]);
    const width = readNumber(placement[0], 0);
    const height = readNumber(placement[1], 0);
    const frameEnd = frameStart + width * height;
    const sheet = { width, colorIndexes: colorIndexes.subarray(frameStart, frameEnd), palette };
    const frame = { sheet, x: 0, y: 0, width, height };
    frames.set(name, { frame, trimmedLeft: readNumber(placement[2], 0), trimmedTop: readNumber(placement[3], 0) });
    frameStart = frameEnd;
  }
  return frames;
};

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

export const readSpriteAssets = (bundle: ArtBundle): ReadonlyMap<string, SpriteAsset> => {
  const spriteAssets = new Map<string, SpriteAsset>();
  const { aliases, assets } = readObject(bundle.description);
  const frames = readFrames(bundle);
  for (const [name, value] of Object.entries(readObject(assets))) {
    const entry = readObject(value);
    const trimmedFrame = frames.get(readText(entry['source'], name));
    if (trimmedFrame) spriteAssets.set(name, readSpriteAsset(entry, trimmedFrame));
  }
  addAliases(spriteAssets, aliases);
  return spriteAssets;
};
