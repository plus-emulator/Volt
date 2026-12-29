import type { Friend, Player } from '@volt/world';
import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { RoomView } from '../room-view.ts';
import type { SafetyControls } from '../safety-controls.ts';
import type { OpenPanels } from './create-open-panels.ts';
import { OpenedPanel } from './opened-panel.tsx';
import styles from './open-friends.module.css';

const ConversationPanel = lazy(() => import('../conversation-panel/conversation-panel.tsx'), {
  export: 'ConversationPanel',
});
const FriendsPanel = lazy(() => import('../friends-panel/friends-panel.tsx'), { export: 'FriendsPanel' });

interface OpenFriendsProps {
  readonly friends: FriendsControls;
  readonly contributions: Contributions;
  readonly habbicons: HabbiconControls;
  readonly player: Player;
  readonly profile: ProfileControls;
  readonly safety: SafetyControls;
  readonly view: RoomView;
  readonly panels: OpenPanels;
}

export const OpenFriends = (props: OpenFriendsProps) => {
  const friendsById = followSource(props.friends.friends, (friends) => friends.friendsById);
  const openFriendId = followSource(props.friends.conversations, (conversations) => conversations.openFriendId);
  const openFriend = () => friendsById().get(openFriendId() ?? 0);
  const report = ({ id, name }: Friend): void => props.safety.reports.start({ kind: 'friend', accountId: id, name });
  return (
    <>
      <OpenedPanel opening={props.panels.openPanels().get('friends')}>
        <FriendsPanel
          controls={props.friends}
          openSection={props.panels.friendsSection()}
          loadPortrait={props.view.loadPortrait}
          onOpenSection={props.panels.openFriendsSection}
          onOpenProfile={props.profile.open}
          onClose={() => props.panels.toggle('friends')}
        />
      </OpenedPanel>
      <div class={styles['beside']}>
        <LoadedPanel>
          <Show when={openFriend()}>
            {(friend) => (
              <ConversationPanel
                friend={friend()}
                friendsById={friendsById()}
                controls={props.friends}
                contributions={props.contributions}
                habbicons={props.habbicons}
                player={props.player}
                loadPortrait={props.view.loadPortrait}
                onOpenProfile={props.profile.open}
                onReport={report}
              />
            )}
          </Show>
        </LoadedPanel>
      </div>
    </>
  );
};
