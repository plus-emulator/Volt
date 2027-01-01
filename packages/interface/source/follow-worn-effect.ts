import { findPlayerAvatar, type Player, type Room } from '@volt/world';
import type { Accessor } from 'solid-js';
import { followSource } from './follow-source.ts';

export const NO_EFFECT = 0;

export const followWornEffect = (room: Room, player: Player): Accessor<number> =>
  followSource(room, ({ avatars }) => findPlayerAvatar(avatars, player.details?.id ?? 0)?.effectNumber ?? NO_EFFECT);
