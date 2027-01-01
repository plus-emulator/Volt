import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendRequestCardsProps } from '../friend-request-card/friend-request-cards.tsx';

const FriendRequestCards = lazy(() => import('../friend-request-card/friend-request-cards.tsx'), {
  export: 'FriendRequestCards',
});

export const OpenFriendRequests = (props: FriendRequestCardsProps) => {
  const hasRequests = followSource(props.controls.friends.friends, (friends) => friends.requests.length > 0);
  return (
    <LoadedPanel when={hasRequests()}>
      <FriendRequestCards {...props} />
    </LoadedPanel>
  );
};
