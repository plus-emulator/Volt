import { type JsonObject, readObject } from './read-json.ts';
import type { Picture } from './read-png.ts';

const ALPHA_SHIFT = 24;

export interface SourceFrame {
  readonly placement: readonly number[];
  readonly columns: Uint32Array;
}

interface Area {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

const readArea = (area: unknown): Area => {
  const { h: height = 0, w: width = 0, x: left = 0, y: top = 0 } = readObject(area);
  return { left: Number(left), top: Number(top), width: Number(width), height: Number(height) };
};

const isInside = ({ height, left, top, width }: Area, picture: Picture): boolean =>
  left >= 0 && top >= 0 && width > 0 && height > 0 && left + width <= picture.width && top + height <= picture.height;

const cutColumns = (picture: Picture, area: Area): Uint32Array => {
  if (!isInside(area, picture)) throw new Error('A frame is empty or lies outside the image');
  const { height, left, top, width } = area;
  const columns = new Uint32Array(width * height);
  for (const position of columns.keys()) {
    const column = left + Math.floor(position / height);
    const row = top + (position % height);
    const color = picture.pixels[row * picture.width + column] ?? 0;
    columns[position] = color >>> ALPHA_SHIFT === 0 ? 0 : color;
  }
  return columns;
};

const cutFrame = (picture: Picture, entry: JsonObject): SourceFrame => {
  if (entry['rotated'] === true) throw new Error('Rotated frames are not supported');
  const area = readArea(entry['frame']);
  const trimmed = readArea(entry['spriteSourceSize']);
  const trimmedPlace = trimmed.left !== 0 || trimmed.top !== 0 ? [trimmed.left, trimmed.top] : [];
  return { placement: [area.width, area.height, ...trimmedPlace], columns: cutColumns(picture, area) };
};

export const cutFrames = (
  bundleName: string,
  picture: Picture,
  spritesheet: unknown,
): Readonly<Record<string, SourceFrame>> =>
  Object.fromEntries(
    Object.entries(readObject(readObject(spritesheet)['frames']))
      .map(([name, entry]) => [name.replace(`${bundleName}_`, ''), cutFrame(picture, readObject(entry))] as const)
      .toSorted(([first], [second]) => (first < second ? -1 : 1)),
  );
