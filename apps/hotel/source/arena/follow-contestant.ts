import type { RoomCanvas } from '../room-view/room-canvas.ts';

const NARROWEST_WIDE_SCREEN = 768;
const WIDE_EDGE = { across: 128, above: 140, below: 120 };
const NARROW_EDGE = { across: 128, above: 190, below: 360 };

const findExcess = (position: number, lowest: number, highest: number): number => {
  if (lowest > highest) return position - (lowest + highest) / 2;
  return position - Math.min(highest, Math.max(lowest, position));
};

export const keepContestantInView = (roomCanvas: RoomCanvas, playerId: number): void => {
  roomCanvas.followers.followFigure({ accountId: playerId, kind: 'player' }, (head) => {
    const { height, width } = roomCanvas.place.containerSize;
    if (!head || width === 0 || height === 0) return;
    const edge = width < NARROWEST_WIDE_SCREEN ? NARROW_EDGE : WIDE_EDGE;
    const x = findExcess(head.x, edge.across, width - edge.across);
    const y = findExcess(head.y, edge.above, height - edge.below);
    if (x !== 0 || y !== 0) roomCanvas.panFrom(roomCanvas.pan, { x: -x, y: -y });
  });
};
