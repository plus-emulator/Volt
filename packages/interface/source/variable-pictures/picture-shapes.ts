import type { VariablePicture } from '@volt/world';

export interface BarShape {
  readonly name: 'plain' | 'thin' | 'blocks' | 'stripes' | 'arrows' | 'thermometer' | 'boss';
  readonly lengths: readonly number[];
  readonly pieceLength?: number;
}

const HUGE = 100;
const BAR_ENDS = 6;
const USUAL_LENGTHS = [29, 45, 61, 77, 93];

const BAR_SHAPES: ReadonlyMap<number, BarShape> = new Map<number, BarShape>([
  [0, { name: 'plain', lengths: USUAL_LENGTHS }],
  [1, { name: 'thin', lengths: USUAL_LENGTHS }],
  [2, { name: 'blocks', lengths: [30, 38, 54, 70, 86], pieceLength: 8 }],
  [3, { name: 'stripes', lengths: [29, 37, 53, 69, 85] }],
  [4, { name: 'arrows', lengths: [33, 42, 60, 78, 96], pieceLength: 9 }],
  [10, { name: 'plain', lengths: [32, 32, 48, 64, 64] }],
  [13, { name: 'thermometer', lengths: [26, 36, 51, 66, 81], pieceLength: 5 }],
  [100, { name: 'boss', lengths: [100, 100, 100, 100, 150, 200] }],
]);

const PLAIN_BAR: BarShape = { name: 'plain', lengths: USUAL_LENGTHS };

export const findBarShape = (shape: number): BarShape => BAR_SHAPES.get(shape) ?? PLAIN_BAR;

export const measureBar = ({ lengths, pieceLength }: BarShape, { options, size }: VariablePicture): number => {
  const pieces = Number(options.get('segments') ?? 0);
  if (pieceLength && pieces > 0) return pieces * pieceLength + BAR_ENDS;
  return lengths[size === HUGE ? lengths.length - 1 : size] ?? 0;
};
