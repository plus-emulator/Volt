export interface FrameSize {
  readonly width: number;
  readonly height: number;
}

const isList = (value: unknown): value is readonly unknown[] => Array.isArray(value);

const isLength = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0;

const readFrameSize = (frame: unknown): FrameSize => {
  const [width, height] = isList(frame) ? frame : [];
  if (!isLength(width) || !isLength(height)) throw new Error('The bundle has a frame without a size');
  return { width, height };
};

export const readFrameSizes = (description: unknown): readonly FrameSize[] => {
  const hasFrames = typeof description === 'object' && description !== null && 'frames' in description;
  return hasFrames ? Object.values(description.frames ?? {}).map(readFrameSize) : [];
};
