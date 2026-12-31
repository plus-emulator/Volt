import type { ColorEffect, OverlayEffect, PhotoEffect } from '../camera-controls.ts';

export type PhotoLayer = { readonly strength: number } & (
  | { readonly effect: ColorEffect }
  | { readonly effect: OverlayEffect; readonly picture: HTMLImageElement }
);

export interface PhotoLook {
  readonly photo: HTMLImageElement;
  readonly layers: readonly PhotoLayer[];
  readonly isZoomed: boolean;
}

const COLUMNS = 5;
const CHANNELS = 4;
const BRIGHTEST = 255;
const UNCHANGED: readonly number[] = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];

export const isFrame = ({ kind }: PhotoEffect): boolean => kind === 'frame';

const weaken = (matrix: readonly number[], strength: number): readonly number[] =>
  UNCHANGED.map((still, position) => still + ((matrix[position] ?? still) - still) * strength);

const addShifts = (matrix: readonly number[]): Float32Array =>
  Float32Array.from({ length: CHANNELS * CHANNELS }, (_weight, position) => {
    const column = position % CHANNELS;
    const row = ((position - column) / CHANNELS) * COLUMNS;
    const weight = matrix[row + column] ?? 0;
    return column === CHANNELS - 1 ? (weight + (matrix[row + CHANNELS] ?? 0)) * BRIGHTEST : weight;
  });

const recolor = (context: CanvasRenderingContext2D, matrix: readonly number[]): void => {
  const { height, width } = context.canvas;
  const image = context.getImageData(0, 0, width, height);
  const pixels = image.data;
  const weights = addShifts(matrix);
  const mix = (channel: number, start: number): number => {
    const row = channel * CHANNELS;
    return (
      (weights[row] ?? 0) * (pixels[start] ?? 0) +
      (weights[row + 1] ?? 0) * (pixels[start + 1] ?? 0) +
      (weights[row + 2] ?? 0) * (pixels[start + 2] ?? 0) +
      (weights[row + 3] ?? 0)
    );
  };
  for (let start = 0; start < pixels.length; start += CHANNELS) {
    const opacity = mix(3, start) / BRIGHTEST;
    const red = mix(0, start) * opacity;
    const green = mix(1, start) * opacity;
    pixels[start + 2] = mix(2, start) * opacity;
    pixels[start] = red;
    pixels[start + 1] = green;
  }
  context.putImageData(image, 0, 0);
};

const drawPhoto = (context: CanvasRenderingContext2D, { isZoomed, photo }: PhotoLook): void => {
  const { height, width } = context.canvas;
  const shownShare = isZoomed ? 0.5 : 1;
  const [shownWidth, shownHeight] = [photo.naturalWidth * shownShare, photo.naturalHeight * shownShare];
  const [left, top] = [(photo.naturalWidth - shownWidth) / 2, (photo.naturalHeight - shownHeight) / 2];
  context.imageSmoothingEnabled = !isZoomed;
  context.drawImage(photo, left, top, shownWidth, shownHeight, 0, 0, width, height);
};

export const developPhoto = (canvas: HTMLCanvasElement, look: PhotoLook): void => {
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return;
  drawPhoto(context, look);
  context.imageSmoothingEnabled = true;
  for (const layer of look.layers) {
    if ('picture' in layer) {
      context.save();
      context.globalAlpha = layer.strength;
      context.globalCompositeOperation = layer.effect.blend;
      context.drawImage(layer.picture, 0, 0, canvas.width, canvas.height);
      context.restore();
    } else {
      recolor(context, weaken(layer.effect.matrix, layer.strength));
    }
  }
};
