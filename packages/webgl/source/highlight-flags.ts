import type { HighlightColor } from '@volt/scene';

export const HIGHLIGHT_FLAGS: Readonly<Record<HighlightColor, number>> = {
  green: 2,
  blue: 4,
  purple: 6,
  bright: 8,
  pointed: 10,
};
