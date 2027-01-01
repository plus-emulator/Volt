import type { Friend } from '@volt/world';
import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { OpenPanels } from './create-open-panels.ts';
import { OpenPanel } from './open-panel.tsx';
import styles from './open-friends.module.css';

const ConversationPanel = lazy(() => import('../conversation-panel/conversation-panel.tsx'), {
  export: 'ConversationPanel',
});
const FriendsPanel = lazy(() => import('../friends-panel/friends-panel.tsx'), { export: 'FriendsPanel' });

interface OpenFriendsProps {
  readonly controls: HotelControls;
  readonly panels: OpenPanels;
}

export const OpenFriends = (props: OpenFriendsProps) => {
  const friendsById = followSource(props.controls.friends.friends, (friends) => friends.friendsById);
  const openFriend = () => {
    const { currentFriendId, isOpen } = props.controls.friends.conversationWindow;
    return isOpen() ? friendsById().get(currentFriendId() ?? 0) : undefined;
  };
  const report = ({ id, name }: Friend): void =>
    props.controls.safety.reportWindow.open({ kind: 'friend', accountId: id, name });
  return (
    <>
      <OpenPanel opening={props.panels.openPanels().get('friends')}>
        <FriendsPanel
          controls={props.controls.friends}
          player={props.controls.player}
          openSection={props.panels.friendsSection()}
          onOpenSection={props.panels.openFriendsSection}
          onOpenProfile={props.controls.profile.open}
          onClose={() => props.panels.toggle('friends')}
        />
      </OpenPanel>
      <div class={styles['beside']}>
        <LoadedPanel when={openFriend()}>
          {(friend) => (
            <ConversationPanel
              friend={friend()}
              friendsById={friendsById()}
              controls={props.controls.friends}
              contributions={props.controls.contributions}
              habbicons={props.controls.habbicons}
              player={props.controls.player}
              onOpenProfile={props.controls.profile.open}
              onReport={report}
            />
          )}
        </LoadedPanel>
      </div>
    </>
  );
};
