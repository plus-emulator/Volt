import { titled } from '../wired-fields/plain-fields.tsx';

const OPERATIONS_ALONE = new Set([60, 103, 110]);
const PLAIN_OPERATIONS = [0, 1, 2, 3, 4, 5, 6, 40, 41, 50, 60] as const;
const BIT_OPERATIONS = [
  100, 101, 102, 103, 104, 105, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122,
] as const;

export const OPERATIONS = titled(
  [...PLAIN_OPERATIONS, ...BIT_OPERATIONS],
  (value) => `wiredfurni.params.variables.operation.${value}`,
);

export const hasAmount = (operation: number): boolean => !OPERATIONS_ALONE.has(operation);
