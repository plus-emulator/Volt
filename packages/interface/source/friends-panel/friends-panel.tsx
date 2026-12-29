import { onCleanup, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { RoomView } from '../room-view.ts';
import { FoldingSection } from './folding-section.tsx';
import { FriendList } from './friend-list.tsx';
import { FriendRequests } from './friend-requests.tsx';
import styles from './friends-panel.module.css';
import type { FriendsSection } from './friends-section.ts';
import { PlayerSearch } from './player-search.tsx';

interface FriendsPanelProps {
  readonly controls: FriendsControls;
  readonly openSection: FriendsSection | undefined;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenSection: (section: FriendsSection | undefined) => void;
  readonly onOpenProfile: (accountId: number) => void;
  readonly onClose: () => void;
}

export const FriendsPanel = (props: FriendsPanelProps) => {
  loadPanelArt('friends');
  const { friends } = props.controls;
  const friendsById = followSource(friends, (source) => source.friendsById);
  const categories = followSource(friends, (source) => source.categories);
  const requests = followSource(friends, (source) => source.requests);
  onSettled(() => props.controls.openList());
  onCleanup(() => props.controls.closeList());
  const describeRequests = () => (requests().length > 0 ? `Friend Requests (${requests().length})` : 'Friend Requests');
  return (
    <Panel title="Friends" onClose={props.onClose}>
      <div class={styles['friends']}>
        <FoldingSection name="friends" title="Friends" openSection={props.openSection} onOpen={props.onOpenSection}>
          <FriendList {...props} friendsById={friendsById()} categories={categories()} />
        </FoldingSection>
        <FoldingSection
          name="requests"
          title={describeRequests()}
          openSection={props.openSection}
          onOpen={props.onOpenSection}
        >
          <FriendRequests {...props} requests={requests()} />
        </FoldingSection>
        <FoldingSection name="search" title="Search" openSection={props.openSection} onOpen={props.onOpenSection}>
          <PlayerSearch {...props} friendsById={friendsById()} />
        </FoldingSection>
      </div>
    </Panel>
  );
};
