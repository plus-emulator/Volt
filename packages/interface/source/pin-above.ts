import type { ScreenPoint } from './room-view.ts';

const GAP = '0.25rem';

const pinAcross = (x: number): string =>
  `calc(clamp(${GAP}, ${x}px - 50%, 100vi - 100% - ${GAP}) + min(0px, ${x}px) + max(0px, ${x}px - 100vi))`;

const pinDown = (y: number): string =>
  `calc(max(var(--edge-top) + ${GAP}, ${y}px - 100%) + min(0px, ${y}px - var(--edge-top)))`;

export const pinAbove = (roomShift: ScreenPoint, spot: ScreenPoint): string =>
  `${pinAcross(roomShift.x + spot.x)} ${pinDown(roomShift.y + spot.y)}`;
