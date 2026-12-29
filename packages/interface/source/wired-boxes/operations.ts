import type { Options } from '../wired-fields/plain-fields.tsx';

const OPERATIONS_ALONE = new Set([60, 103, 110]);

export const OPERATIONS: Options<number> = [
  { value: 0, title: 'Set to' },
  { value: 1, title: 'Add' },
  { value: 2, title: 'Subtract' },
  { value: 3, title: 'Multiply by' },
  { value: 4, title: 'Divide by' },
  { value: 5, title: 'Raise to the power' },
  { value: 6, title: 'Remainder of a division by' },
  { value: 40, title: 'Keep at least' },
  { value: 41, title: 'Keep at most' },
  { value: 50, title: 'Random number below' },
  { value: 60, title: 'Remove the minus sign' },
  { value: 100, title: 'Bitwise and' },
  { value: 101, title: 'Bitwise or' },
  { value: 102, title: 'Bitwise exclusive or' },
  { value: 103, title: 'Flip all bits' },
  { value: 104, title: 'Shift bits left' },
  { value: 105, title: 'Shift bits right' },
  { value: 110, title: 'Count the bits that are on' },
  { value: 111, title: 'Next bit that is off, from' },
  { value: 112, title: 'Next bit that is on, from' },
  { value: 113, title: 'Previous bit that is off, from' },
  { value: 114, title: 'Previous bit that is on, from' },
  { value: 115, title: 'Read bit' },
  { value: 116, title: 'Turn on bit' },
  { value: 117, title: 'Turn off bit' },
  { value: 118, title: 'Flip bit' },
  { value: 119, title: 'Next bit that is off, after' },
  { value: 120, title: 'Next bit that is on, after' },
  { value: 121, title: 'Previous bit that is off, before' },
  { value: 122, title: 'Previous bit that is on, before' },
];

export const OPERATIONS_WITH_AMOUNT: readonly number[] = OPERATIONS.map(({ value }) => value).filter(
  (operation) => !OPERATIONS_ALONE.has(operation),
);
