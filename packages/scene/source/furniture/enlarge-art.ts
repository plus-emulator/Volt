import { type JsonObject, readNumber, readObject, readObjects, readText } from '../json-object.ts';
import type { ArtBundle } from '../sprite-asset.ts';

const GROWTH = 2;
const HALF_SIZE = 32;
const FULL_SIZE = 64;

const isOfSize = (assetName: string, size: number): boolean => assetName.includes(`_${size}_`);

const readFrameSize = (frame: unknown): readonly number[] => Object.values(readObject(frame)).map(Number);

const measureWidest = ({ assets, frames }: JsonObject, size: number): number =>
  Math.max(
    0,
    ...Object.entries(readObject(assets))
      .filter(([name]) => isOfSize(name, size))
      .map(([name, asset]) => {
        const [width = 0] = readFrameSize(readObject(frames)[readText(readObject(asset)['source'], name)]);
        return width;
      }),
  );

const enlargeAssets = (assets: unknown): JsonObject =>
  Object.fromEntries(
    Object.entries(readObject(assets))
      .filter(([name]) => isOfSize(name, HALF_SIZE))
      .map(([name, value]) => {
        const asset = readObject(value);
        return [
          name.replace(`_${HALF_SIZE}_`, `_${FULL_SIZE}_`),
          {
            ...asset,
            source: readText(asset['source'], name),
            x: readNumber(asset['x'], 0) * GROWTH,
            y: readNumber(asset['y'], 0) * GROWTH,
          },
        ];
      }),
  );

const enlargePixels = (frames: JsonObject, colorIndexes: ArrayLike<number>): Uint32Array => {
  const sizes = Object.values(frames).map(readFrameSize);
  const pixelCount = sizes.reduce((total, [width = 0, height = 0]) => total + width * height, 0);
  const enlarged = new Uint32Array(pixelCount * GROWTH * GROWTH);
  let start = 0;
  let position = 0;
  for (const [width = 0, height = 0] of sizes) {
    for (let row = 0; row < height * GROWTH; row += 1) {
      for (let column = 0; column < width * GROWTH; column += 1) {
        enlarged[position] = colorIndexes[start + (row >> 1) * width + (column >> 1)] ?? 0;
        position += 1;
      }
    }
    start += width * height;
  }
  return enlarged;
};

export const enlargeSmallArt = (bundle: ArtBundle): ArtBundle => {
  const description = readObject(bundle.description);
  const halfSizeWidth = measureWidest(description, HALF_SIZE);
  if (halfSizeWidth === 0 || measureWidest(description, FULL_SIZE) > halfSizeWidth) return bundle;
  const frames = readObject(description['frames']);
  return {
    palette: bundle.palette,
    colorIndexes: enlargePixels(frames, bundle.colorIndexes),
    description: {
      ...description,
      assets: enlargeAssets(description['assets']),
      frames: Object.fromEntries(
        Object.entries(frames).map(([name, frame]) => [name, readFrameSize(frame).map((length) => length * GROWTH)]),
      ),
      visualizations: readObjects(description['visualizations'])
        .filter(({ size }) => size === HALF_SIZE)
        .map((visualization) => ({ ...visualization, size: FULL_SIZE })),
    },
  };
};
