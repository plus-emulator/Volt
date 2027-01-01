import type { HolderReference } from '@volt/world';
import type { RoomView, ScreenPoint } from '../room-view.ts';

const UNNOTICED_SHARE = 0.05;

export const followAboveTile = (
  view: RoomView,
  holder: HolderReference,
  onMove: (point: ScreenPoint | undefined) => void,
): (() => void) => {
  let tile: ScreenPoint | undefined;
  let shownHeight = 0;
  const leaveTile = view.followHolderTile(holder, (point) => {
    tile = point;
  });
  const leaveTop = view.followHolder(holder, (top) => {
    if (!tile || !top) {
      onMove(undefined);
      return;
    }
    const height = tile.y - top.y;
    const isKept = height <= shownHeight && shownHeight - height <= Math.abs(height) * UNNOTICED_SHARE;
    if (!isKept) shownHeight = height;
    onMove({ x: tile.x, y: tile.y - shownHeight });
  });
  return () => {
    leaveTile();
    leaveTop();
  };
};
