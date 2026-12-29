import type { Forums } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export const applyUnreadForumsPacket = createApplier<Forums>({
  unreadForumsCounted: (forums, { unreadCount }) => forums.countUnread(unreadCount),
});
