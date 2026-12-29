import { type Avatar, findPlayerAvatar, findRiddenPet, type Player, type Room } from '@volt/world';
import type { Accessor } from 'solid-js';
import { followSource } from './follow-source.ts';

interface RiderSources {
  readonly player: Player;
  readonly room: Room;
}

export const followRiddenPet = ({ player, room }: RiderSources): Accessor<Avatar | undefined> =>
  followSource(room, ({ avatars }) => {
    const rider = findPlayerAvatar(avatars, player.details?.id ?? 0);
    return rider && findRiddenPet(avatars, rider);
  });
