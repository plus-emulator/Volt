import { lazy } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const ConversationsButton = lazy(() => import('./conversations-button.tsx'), { export: 'ConversationsButton' });

export const OpenConversationsButton = (props: { readonly controls: FriendsControls }) => (
  <LoadedPanel when={props.controls.conversationWindow.currentFriendId()}>
    {(friendId) => <ConversationsButton controls={props.controls} friendId={friendId()} />}
  </LoadedPanel>
);
