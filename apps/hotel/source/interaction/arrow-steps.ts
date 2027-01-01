import type { Tile } from '@volt/world';

export const ARROW_STEPS: Readonly<Record<string, Tile>> = {
  ArrowUp: { x: -1, y: -1 },
  ArrowDown: { x: 1, y: 1 },
  ArrowLeft: { x: -1, y: 1 },
  ArrowRight: { x: 1, y: -1 },
};
