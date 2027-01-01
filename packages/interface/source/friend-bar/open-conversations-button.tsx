import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const ConversationsButton = lazy(() => import('./conversations-button.tsx'), { export: 'ConversationsButton' });

export const OpenConversationsButton = (props: { readonly controls: FriendsControls }) => {
  const currentFriendId = followSource(props.controls.conversations, (source) => source.currentFriendId);
  return (
    <LoadedPanel when={currentFriendId()}>
      {(friendId) => <ConversationsButton controls={props.controls} friendId={friendId()} />}
    </LoadedPanel>
  );
};
