import type { PluginApi } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import { typingMessage } from './generated/messages.ts';

const SHOWN_MILLISECONDS = 8000;

export const followTypingFriends = (hotel: PluginApi): Accessor<ReadonlySet<number>> => {
  const [friendIds, setFriendIds] = createSignal<ReadonlySet<number>>(new Set<number>());
  const stopTimers = new Map<number, () => void>();
  const forget = (friendId: number): void => {
    stopTimers.delete(friendId);
    setFriendIds((known) => known.difference(new Set([friendId])));
  };

  hotel.messages.listen(typingMessage, ({ friend, typing }) => {
    stopTimers.get(friend)?.();
    if (!typing) {
      forget(friend);
      return;
    }
    setFriendIds((known) => known.union(new Set([friend])));
    stopTimers.set(
      friend,
      hotel.wait(SHOWN_MILLISECONDS, () => forget(friend)),
    );
  });

  return friendIds;
};
