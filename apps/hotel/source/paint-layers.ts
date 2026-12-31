import type { TurnedFigure } from '@volt/interface';
import type { SpriteImage } from '@volt/scene';
import { splitColor } from '@volt/world';
import { paintImage } from './paint-image.ts';

const FULL_CHANNEL = 255;
const CHANNEL_COUNT = 4;
const PLAIN_TINT = 0xffffff;

const turnDarknessClear = ({ data: channels }: ImageData): void => {
  for (let index = 0; index < channels.length; index += CHANNEL_COUNT) {
    const [red = 0, green = 0, blue = 0, alpha = 0] = channels.subarray(index, index + CHANNEL_COUNT);
    const brightness = Math.max(red, green, blue, 1) / FULL_CHANNEL;
    channels.set([red / brightness, green / brightness, blue / brightness, alpha * brightness], index);
  }
};

const tintPixels = ({ data: channels }: ImageData, tint: number): void => {
  const { blue, green, red } = splitColor(tint);
  for (let index = 0; index < channels.length; index += CHANNEL_COUNT) {
    const [pixelRed = 0, pixelGreen = 0, pixelBlue = 0] = channels.subarray(index, index + CHANNEL_COUNT);
    channels.set(
      [(pixelRed * red) / FULL_CHANNEL, (pixelGreen * green) / FULL_CHANNEL, (pixelBlue * blue) / FULL_CHANNEL],
      index,
    );
  }
};

const openCanvas = (width: number, height: number): OffscreenCanvasRenderingContext2D => {
  const context = new OffscreenCanvas(width, height).getContext('2d');
  if (!context) throw new Error('This browser cannot draw pictures');
  return context;
};

export const paintLayers = (layers: readonly SpriteImage[]): TurnedFigure | undefined => {
  if (layers.length === 0) return undefined;
  const left = Math.min(...layers.map(({ offsetX }) => offsetX));
  const top = Math.min(...layers.map(({ offsetY }) => offsetY));
  const width = Math.max(...layers.map(({ frame, offsetX }) => offsetX + frame.width)) - left;
  const height = Math.max(...layers.map(({ frame, offsetY }) => offsetY + frame.height)) - top;
  const picture = openCanvas(width, height);
  for (const layer of layers) {
    const isGlow = layer.blend === 'add';
    const image = paintImage(layer);
    if (layer.tint !== PLAIN_TINT) tintPixels(image, layer.tint);
    if (isGlow) turnDarknessClear(image);
    const painted = openCanvas(image.width, image.height);
    painted.putImageData(image, 0, 0);
    picture.globalAlpha = layer.alpha;
    picture.globalCompositeOperation = isGlow ? 'lighter' : 'source-over';
    picture.drawImage(painted.canvas, layer.offsetX - left, layer.offsetY - top);
  }
  return { picture: picture.getImageData(0, 0, width, height), x: left, y: top };
};
