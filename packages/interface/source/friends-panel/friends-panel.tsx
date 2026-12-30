import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { FoldingSection } from './folding-section.tsx';
import { FriendList } from './friend-list.tsx';
import { FriendRequests } from './friend-requests.tsx';
import type { FriendsSection } from './friends-section.ts';
import { PlayerSearch } from './player-search.tsx';
import { TipFrame } from './tip-frame.tsx';

interface FriendsPanelProps {
  readonly controls: FriendsControls;
  readonly player: Player;
  readonly openSection: FriendsSection | undefined;
  readonly onOpenSection: (section: FriendsSection | undefined) => void;
  readonly onOpenProfile: (accountId: number) => void;
  readonly onClose: () => void;
}

const OPEN_RULES: WindowRules = {
  size: [230, 350],
  place: [110, 50],
  resize: { least: [220, 250], most: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY] },
};

const FOLDED_RULES: WindowRules = { size: [230, 'auto'], place: [110, 50] };

export const FriendsPanel = (props: FriendsPanelProps) => {
  loadPanelArt('friends');
  const { friends } = props.controls;
  const friendsById = followSource(friends, (source) => source.friendsById);
  const categories = followSource(friends, (source) => source.categories);
  const requests = followSource(friends, (source) => source.requests);
  const hasRequests = () => requests().length > 0 || props.openSection === 'requests';
  return (
    <Panel title="Friends" frame="blue" rules={props.openSection ? OPEN_RULES : FOLDED_RULES} onClose={props.onClose}>
      <TipFrame>
        <FoldingSection
          name="friends"
          title="Friends"
          tip="Your friends"
          openSection={props.openSection}
          onOpen={props.onOpenSection}
        >
          <FriendList {...props} friendsById={friendsById()} categories={categories()} />
        </FoldingSection>
        <Show when={hasRequests()}>
          <FoldingSection
            name="requests"
            title="Friend Requests"
            tip="Friend requests"
            openSection={props.openSection}
            onOpen={props.onOpenSection}
          >
            <FriendRequests {...props} requests={requests()} />
          </FoldingSection>
        </Show>
        <FoldingSection
          name="search"
          title="search"
          tip="Search for Habbos"
          openSection={props.openSection}
          onOpen={props.onOpenSection}
        >
          <PlayerSearch {...props} friendsById={friendsById()} />
        </FoldingSection>
      </TipFrame>
    </Panel>
  );
};
