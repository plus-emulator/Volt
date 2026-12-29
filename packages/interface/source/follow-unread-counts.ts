import type { Conversations } from '@volt/world';
import { followSource } from './follow-source.ts';

export const followUnreadCounts = (conversations: Conversations): ((friendId: number) => number) => {
  const countUnread = followSource(conversations, (source) => (friendId: number) => source.find(friendId).unreadCount);
  return (friendId) => countUnread()(friendId);
};
