import type { Overlap } from '../room-selection.ts';

interface Area {
  readonly width: number;
  readonly height: number;
}

const MENU_WIDTH = 218;
export const ROW_GAP = 1;
const MOST_SHOWN_ROWS = 8;
const SIDE_GAP = 12;
const VERTICAL_GAP = 6;

export const ROW_STEP = 39;

export const placeOverlapMenu = ({ holders, x, y }: Overlap, area: Area) => {
  const height = Math.min(area.height, Math.min(MOST_SHOWN_ROWS, holders.length) * ROW_STEP - ROW_GAP);
  const isBesideRight = x + SIDE_GAP + MENU_WIDTH <= area.width;
  const top = y >= height + VERTICAL_GAP ? y - height - VERTICAL_GAP : y + VERTICAL_GAP;
  return {
    height,
    x: Math.max(0, isBesideRight ? x + SIDE_GAP : x - MENU_WIDTH - SIDE_GAP),
    y: Math.max(0, Math.min(area.height - height, top)),
  };
};
