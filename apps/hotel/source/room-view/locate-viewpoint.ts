import type { Point } from '@volt/scene';
import { PHOTO_SIZE, type Viewpoint } from '@volt/world';

export interface ViewpointSources {
  readonly canvas: { readonly width: number; readonly height: number };
  readonly roomShift: Point;
  readonly frame: Point;
}

const LARGEST_VIEW = 2048;

const fitAxis = (canvasSize: number, shift: number, frame: number) => {
  const size = Math.min(Math.max(canvasSize, PHOTO_SIZE), LARGEST_VIEW);
  const start = Math.min(Math.max(frame, 0), size - PHOTO_SIZE);
  return { size, start, offset: shift + start - frame - Math.trunc(size / 2) };
};

export const locateViewpoint = ({ roomShift, canvas, frame }: ViewpointSources): Viewpoint => {
  const across = fitAxis(canvas.width, roomShift.x, frame.x);
  const down = fitAxis(canvas.height, roomShift.y, frame.y);
  return {
    width: across.size,
    height: down.size,
    offsetX: across.offset,
    offsetY: down.offset,
    x: across.start,
    y: down.start,
  };
};
