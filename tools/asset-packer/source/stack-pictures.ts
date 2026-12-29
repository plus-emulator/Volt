import type { JsonObject } from './read-json.ts';
import type { Picture } from './read-png.ts';

interface PictureStack {
  readonly picture: Picture;
  readonly frames: JsonObject;
}

export const stackPictures = (pictures: ReadonlyMap<string, Picture>): PictureStack => {
  const width = Math.max(...[...pictures.values()].map((picture) => picture.width));
  const height = [...pictures.values()].reduce((total, picture) => total + picture.height, 0);
  const pixels = new Uint32Array(width * height);
  let top = 0;
  const frames = [...pictures].map(([name, picture]) => {
    for (let row = 0; row < picture.height; row += 1) {
      const start = row * picture.width;
      pixels.set(picture.pixels.subarray(start, start + picture.width), (top + row) * width);
    }
    const frame = { x: 0, y: top, w: picture.width, h: picture.height };
    top += picture.height;
    return [name, { frame }] as const;
  });
  return { picture: { width, height, pixels }, frames: Object.fromEntries(frames) };
};
