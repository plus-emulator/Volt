import type { Shape } from './trace-pixels.ts';

const ON_CURVE = 1;
const X_FLAGS = { short: 0x02, sameOrPositive: 0x10 };
const Y_FLAGS = { short: 0x04, sameOrPositive: 0x20 };
const LARGEST_BYTE = 255;
const ALIGNMENT = 4;

export interface EncodedOutline {
  readonly bytes: Buffer;
  readonly left: number;
  readonly pointCount: number;
  readonly shapeCount: number;
}

const write16 = (...values: readonly number[]): Buffer => {
  const bytes = Buffer.alloc(values.length * 2);
  for (const [position, value] of values.entries()) bytes.writeInt16BE(value, position * 2);
  return bytes;
};

const encodeSteps = (places: readonly number[], flags: typeof X_FLAGS): readonly (readonly [number, Buffer])[] =>
  places.map((place, position) => {
    const step = place - (places[position - 1] ?? 0);
    if (step === 0) return [flags.sameOrPositive, Buffer.alloc(0)];
    if (Math.abs(step) > LARGEST_BYTE) return [0, write16(step)];
    return [flags.short + (step > 0 ? flags.sameOrPositive : 0), Buffer.of(Math.abs(step))];
  });

export const encodeOutline = (shapes: readonly Shape[], unitsPerPixel: number): EncodedOutline => {
  const points = shapes.flat();
  const columns = points.map(([x]) => Math.round(x * unitsPerPixel));
  const rows = points.map(([, y]) => Math.round(y * unitsPerPixel));
  const left = Math.min(...columns);
  const columnSteps = encodeSteps(columns, X_FLAGS);
  const rowSteps = encodeSteps(rows, Y_FLAGS);
  let lastPoint = -1;
  const lastPoints = shapes.map(({ length }) => (lastPoint += length));
  const parts = [
    write16(shapes.length, left, Math.min(...rows), Math.max(...columns), Math.max(...rows), ...lastPoints, 0),
    Buffer.from(columnSteps.map(([flag], point) => ON_CURVE + flag + (rowSteps[point]?.[0] ?? 0))),
    ...[...columnSteps, ...rowSteps].map(([, step]) => step),
  ];
  const length = parts.reduce((sum, part) => sum + part.length, 0);
  const bytes = Buffer.concat(parts, Math.ceil(length / ALIGNMENT) * ALIGNMENT);
  return { bytes, left, pointCount: points.length, shapeCount: shapes.length };
};
