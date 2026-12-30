import type { Player, Room } from '@volt/world';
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
    for (const avatar of room.avatars.values()) {
      if (avatar.kind === 'player' && avatar.accountId === accountId && avatar.isTyping) {
        room.changeAvatar(avatar.roomIndex, { isTyping: false });
      }
    }
  },
});
