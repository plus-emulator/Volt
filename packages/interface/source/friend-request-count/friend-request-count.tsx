import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';

export const FriendRequestCount = (props: { readonly controls: FriendsControls }) => {
  const requestCount = followSource(props.controls.friends, ({ requests }) => requests.length);
  return <CountBadge count={requestCount()} label="friend requests" />;
};
