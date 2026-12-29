import type { WiredVariable } from '@volt/world';

const PLAYER_MADE = 0;
const KEPT = 10;

export const isKept = ({ availability, type }: WiredVariable): boolean => type === PLAYER_MADE && availability >= KEPT;
