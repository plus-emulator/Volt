import { type Avatar, findPlayerAvatar, type Player, type Room } from '@volt/world';
import type { Accessor } from 'solid-js';
import { followSource } from './follow-source.ts';

interface CarrierSources {
  readonly player: Player;
  readonly room: Room;
}

const SCRATCHING_HAND = 999_999_999;

export const isCarrying = ({ carriedItemId }: Pick<Avatar, 'carriedItemId'>): boolean =>
  carriedItemId > 0 && carriedItemId !== SCRATCHING_HAND;

export const followCarriedItem = ({ player, room }: CarrierSources): Accessor<boolean> =>
  followSource(room, ({ avatars }) => {
    const avatar = findPlayerAvatar(avatars, player.details?.id ?? 0);
    return avatar !== undefined && isCarrying(avatar);
  });
