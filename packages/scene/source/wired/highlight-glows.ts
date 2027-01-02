import type { HighlightStyle } from '@volt/world';
import type { Glow } from './silhouettes.ts';
import { WHITE } from '../sprite.ts';

export interface HighlightGlow extends Glow {
  readonly color?: number;
  readonly isInFront?: boolean;
}

const BLACK = 0;

const cover = (opacity: number): HighlightGlow => ({ reach: 0, fade: () => opacity, isInFront: true });

export const HIGHLIGHT_GLOWS: Readonly<Record<HighlightStyle, readonly HighlightGlow[]>> = {
  outline: [{ reach: 3, fade: (distance) => (distance > 2 ? 0.5 : 1) }],
  softGlow: [{ reach: 12, fade: (distance) => 0.8 * (1 - distance / 12) }],
  darken: [{ ...cover(0.65), color: BLACK }],
  tint: [cover(0.6)],
  brighten: [{ ...cover(0.8), color: WHITE }],
  neon: [
    { reach: 22, fade: (distance) => 0.75 * (1 - distance / 22) ** 1.5 },
    { reach: 2, fade: () => 0.9, color: WHITE },
  ],
};
