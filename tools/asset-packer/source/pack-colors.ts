import { BYTES_PER_COLOR, countIndexBytes } from '@volt/assets/bundle-format';

const CHANNEL_SHIFTS = Array.from({ length: BYTES_PER_COLOR }, (_shift, channel) => channel * 8);

export const indexColors = (pixelGroups: readonly Uint32Array[]): ReadonlyMap<number, number> => {
  const indexByColor = new Map<number, number>();
  for (const pixels of pixelGroups) {
    const newColors = Uint32Array.from(new Set(pixels).difference(indexByColor)).toSorted();
    for (const color of newColors) indexByColor.set(color, indexByColor.size);
  }
  return indexByColor;
};

export const packPalette = (colors: Uint32Array): Buffer =>
  Buffer.concat(
    CHANNEL_SHIFTS.map((shift) =>
      Buffer.from(colors.map((color, position) => (color >>> shift) - ((colors[position - 1] ?? 0) >>> shift))),
    ),
  );

export const packPixels = (
  pixelGroups: readonly Uint32Array[],
  indexByColor: ReadonlyMap<number, number>,
): readonly Buffer[] => {
  const colorIndexes = pixelGroups.map((pixels) => pixels.map((color) => indexByColor.get(color) ?? 0));
  return CHANNEL_SHIFTS.slice(0, countIndexBytes(indexByColor.size)).flatMap((shift) =>
    colorIndexes.map((indexes) => Buffer.from(indexes.map((colorIndex) => colorIndex >>> shift))),
  );
};
