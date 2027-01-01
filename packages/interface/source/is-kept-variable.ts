import type { WiredVariable } from '@volt/world';

const FIRST_KEPT = 10;
const LAST_KEPT = 11;

export const isKeptVariable = ({ availability }: WiredVariable): boolean =>
  availability >= FIRST_KEPT && availability <= LAST_KEPT;
