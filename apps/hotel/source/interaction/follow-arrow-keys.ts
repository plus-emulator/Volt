import type { ChatField } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import { findPlayerAvatar } from '@volt/world';
import type { Accessor } from 'solid-js';
import { ARROW_STEPS } from './arrow-steps.ts';

export interface WalkSources {
  readonly chatField: ChatField;
  readonly session: HotelSession;
  readonly world: Pick<HotelWorld, 'player' | 'room'>;
}

const REST_MILLISECONDS = 180;

const hasModifier = ({ altKey, ctrlKey, metaKey, shiftKey }: KeyboardEvent): boolean =>
  altKey || ctrlKey || metaKey || shiftKey;

const isKeyTaken = (event: KeyboardEvent, { chatField }: WalkSources): boolean => {
  if (event.defaultPrevented || hasModifier(event)) return true;
  if (chatField.isFocused()) return chatField.text() !== '';
  return document.activeElement?.matches('input, textarea, select, [contenteditable], [role]') ?? false;
};

export const followArrowKeys = (sources: WalkSources, isOn: Accessor<boolean>): void => {
  const { session, world } = sources;
  let restsUntil = 0;
  document.addEventListener('keydown', (event) => {
    const step = ARROW_STEPS[event.key];
    if (!step || !isOn() || isKeyTaken(event, sources)) return;
    const avatar = findPlayerAvatar(world.room.avatars, world.player.details?.id ?? 0);
    if (!avatar) return;
    event.preventDefault();
    if (event.timeStamp < restsUntil) return;
    restsUntil = event.timeStamp + REST_MILLISECONDS;
    const { x, y } = avatar.position;
    session.avatar.walkTo({ x: x + step.x, y: y + step.y });
  });
};
