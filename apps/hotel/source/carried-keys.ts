import type { Carrying } from '@volt/interface';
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

interface SteeredTile {
  readonly carrying: Carrying;
  readonly tile: Tile;
}

const isTypingIn = (target: EventTarget | null): boolean =>
  target instanceof Element && target.matches('input, textarea, select, [contenteditable]');

export const followCarriedKeys = ({ builder, player, room, scene }: KeySources): void => {
  let steered: SteeredTile | undefined;
  const findStart = (carrying: Carrying): Tile | undefined =>
    steered?.carrying === carrying ? steered.tile : findPlayerAvatar(room.avatars, player.details?.id ?? 0)?.position;
  const point = (carrying: Carrying, step: Tile): void => {
    const start = findStart(carrying);
    const tile = start && { x: start.x + step.x, y: start.y + step.y };
    if (!tile || room.stackingMap.heightAt(tile) === undefined) return;
    steered = { carrying, tile };
    scene.floorCarrier.pointAt(tile);
    scene.companionCarrier.pointAt(tile);
  };
  document.addEventListener(
    'keydown',
    (event) => {
      const carrying = builder.carrying();
      const step = ARROW_STEPS[event.key];
      if (!carrying) return;
      if (event.key === 'Escape') builder.stopCarrying();
      else if (step && !isTypingIn(event.target)) point(carrying, step);
      else return;
      event.preventDefault();
    },
    { capture: true },
  );
};
