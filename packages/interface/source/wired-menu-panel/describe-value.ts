import type { WiredVariable } from '@volt/world';

const HIGHEST_VALUE = 2_147_483_647;
const LOWEST_VALUE = -2_147_483_648;

export const describeValue = ({ valueNames }: WiredVariable, value = 0): string => {
  if (value === HIGHEST_VALUE) return `${value} or more`;
  if (value === LOWEST_VALUE) return `${value} or less`;
  const valueName = valueNames.get(value);
  return valueName ? `${value} (${valueName})` : String(value);
};
