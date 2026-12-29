import type { RoomScene } from '@volt/scene';
import { findPlayerAvatar, type Player, type Room, type Tile } from '@volt/world';
import { ARROW_STEPS } from './arrow-steps.ts';
import type { RoomBuilder } from './room-builder.ts';

interface KeySources {
  readonly builder: RoomBuilder;
  readonly player: Player;
  readonly room: Room;
  readonly scene: RoomScene;
}

const isTypingIn = (target: EventTarget | null): boolean =>
  target instanceof Element && target.matches('input, textarea, select, [contenteditable]');

export const followCarriedKeys = ({ builder, player, room, scene }: KeySources): void => {
  let keyTile: Tile | undefined;
  const findStart = (): Tile | undefined =>
    keyTile ?? findPlayerAvatar(room.avatars, player.details?.id ?? 0)?.position;
  const point = (step: Tile): void => {
    const start = findStart();
    keyTile = start && { x: start.x + step.x, y: start.y + step.y };
    scene.floorCarrier.pointAt(keyTile);
    scene.companionCarrier.pointAt(keyTile);
  };
  document.addEventListener(
    'keydown',
    (event) => {
      const step = ARROW_STEPS[event.key];
      if (!builder.isCarrying()) {
        keyTile = undefined;
        return;
      }
      if (event.key === 'Escape') builder.stopCarrying();
      else if (step && !isTypingIn(event.target)) point(step);
      else return;
      event.preventDefault();
    },
    { capture: true },
  );
};
