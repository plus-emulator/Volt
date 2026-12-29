import type { RoomCanvas } from '../room-canvas.ts';

const EDGE = { across: 128, above: 140, below: 120 };

const findExcess = (position: number, lowest: number, highest: number): number => {
  if (lowest > highest) return position - (lowest + highest) / 2;
  return position - Math.min(highest, Math.max(lowest, position));
};

export const keepContestantInView = (roomCanvas: RoomCanvas, playerId: number): void => {
  roomCanvas.followAvatar({ accountId: playerId, kind: 'player' }, (head) => {
    const { clientHeight, clientWidth } = roomCanvas.element.parentElement ?? {};
    if (!head || !clientWidth || !clientHeight) return;
    const x = findExcess(head.x, EDGE.across, clientWidth - EDGE.across);
    const y = findExcess(head.y, EDGE.above, clientHeight - EDGE.below);
    if (x !== 0 || y !== 0) roomCanvas.panFrom(roomCanvas.pan, { x: -x, y: -y });
  });
};
