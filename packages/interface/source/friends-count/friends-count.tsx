import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';

interface FriendsCountProps {
  readonly controls: FriendsControls;
}

export const FriendsCount = (props: FriendsCountProps) => {
  const requestCount = followSource(props.controls.friends, ({ requests }) => requests.length);
  const unreadCount = followSource(props.controls.conversations, (conversations) => conversations.unreadCount);
  return <CountBadge count={requestCount() + unreadCount()} label="new messages and friend requests" />;
};
