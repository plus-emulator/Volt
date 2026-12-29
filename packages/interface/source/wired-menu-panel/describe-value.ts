import type { WiredVariable } from '@volt/world';
import { LARGEST_INTEGER, SMALLEST_INTEGER } from '../integer-limits.ts';

export const describeValue = ({ valueNames }: WiredVariable, value = 0): string => {
  if (value === LARGEST_INTEGER) return `${value} or more`;
  if (value === SMALLEST_INTEGER) return `${value} or less`;
  const valueName = valueNames.get(value);
  return valueName ? `${value} (${valueName})` : String(value);
};
