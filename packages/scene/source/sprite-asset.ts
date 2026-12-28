import { readNumber, readObject, readText } from './json-object.ts';
import type { Frame } from './sprite.ts';

export interface SpriteAsset {
  readonly frame: Frame;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly isFlipped: boolean;
}

const readFrames = (sheetName: string, spritesheet: unknown): ReadonlyMap<string, Frame> =>
  new Map(
    Object.entries(readObject(readObject(spritesheet)['frames'])).map(([name, entry]) => {
      const { h, w, x, y } = readObject(readObject(entry)['frame']);
      const frame: Frame = {
        sheetName,
        x: readNumber(x, 0),
        y: readNumber(y, 0),
        width: readNumber(w, 0),
        height: readNumber(h, 0),
      };
      return [name.replace(`${sheetName}_`, ''), frame];
    }),
  );

export const readSpriteAssets = (sheetName: string, description: unknown): ReadonlyMap<string, SpriteAsset> => {
  const { assets, spritesheet } = readObject(description);
  const frames = readFrames(sheetName, spritesheet);
  const spriteAssets = new Map<string, SpriteAsset>();
  for (const [name, entry] of Object.entries(readObject(assets))) {
    const { flipH, source, x, y } = readObject(entry);
    const frame = frames.get(readText(source, name));
    if (!frame) continue;
    const isFlipped = flipH === true;
    const left = readNumber(x, 0);
    spriteAssets.set(name, {
      frame,
      offsetX: isFlipped ? left - frame.width : -left,
      offsetY: -readNumber(y, 0),
      isFlipped,
    });
  }
  return spriteAssets;
};
