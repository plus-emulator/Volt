import { indexPixels, type LayerPicture } from '@volt/scene';

const TILE_SIZE = 256;

interface PictureSize {
  readonly width: number;
  readonly height: number;
}

const listStarts = (length: number): readonly number[] =>
  Array.from({ length: Math.ceil(length / TILE_SIZE) }, (_start, position) => position * TILE_SIZE);

export const loadImage = async (url: string): Promise<HTMLImageElement> => {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.src = url;
  await image.decode();
  return image;
};

export const cutPicture = (
  { height, width }: PictureSize,
  paint: (context: OffscreenCanvasRenderingContext2D) => void,
): LayerPicture | undefined => {
  const context = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
  if (!context) return undefined;
  context.imageSmoothingQuality = 'high';
  paint(context);
  const tiles = listStarts(height).flatMap((y) =>
    listStarts(width).map((x) => {
      const tileWidth = Math.min(TILE_SIZE, width - x);
      const { data: channels } = context.getImageData(x, y, tileWidth, Math.min(TILE_SIZE, height - y));
      return { x, y, frame: indexPixels(new Uint32Array(channels.buffer), tileWidth) };
    }),
  );
  return { width, height, tiles };
};
