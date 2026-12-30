import { findPlayerAvatar, type Player, type Room } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

interface TypingWorld {
  readonly player: Player;
  readonly room: Room;
}

export const applyTypingPacket = createApplier<TypingWorld>({
  avatarTyped: ({ player, room }, { roomIndex, typing }) => {
    const { accountId, kind } = room.avatars.get(roomIndex) ?? {};
    const isIgnored = kind === 'player' && accountId !== undefined && player.ignoredIds.has(accountId);
    room.changeAvatar(roomIndex, { isTyping: typing === 1 && !isIgnored });
  },
  ignoredChanged: ({ room }, { accountId }) => {
    const avatar = findPlayerAvatar(room.avatars, accountId);
    if (avatar) room.changeAvatar(avatar.roomIndex, { isTyping: false });
  },
});
