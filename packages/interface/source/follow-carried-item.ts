import { findPlayerAvatar, type Player, type Room } from '@volt/world';
import type { Accessor } from 'solid-js';
import { followSource } from './follow-source.ts';

interface CarrierSources {
  readonly player: Player;
  readonly room: Room;
}

const SCRATCHING_HAND = 999_999_999;

export const followCarriedItem = ({ player, room }: CarrierSources): Accessor<boolean> =>
  followSource(room, ({ avatars }) => {
    const { carriedItemId = 0 } = findPlayerAvatar(avatars, player.details?.id ?? 0) ?? {};
    return carriedItemId > 0 && carriedItemId !== SCRATCHING_HAND;
  });
