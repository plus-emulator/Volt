import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { isUprightPhone } from '../is-phone.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { followArrivals } from './follow-arrivals.ts';
import { FoldingSection } from './folding-section.tsx';
import { FriendList } from './friend-list.tsx';
import { FriendRequests } from './friend-requests.tsx';
import type { FriendsSection } from './friends-section.ts';
import { FriendsTabs } from './friends-tabs.tsx';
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
  margins: [25, 1, 6],
  resize: { width: [220], height: [197] },
};

const REQUESTS_RULES: WindowRules = { ...OPEN_RULES, size: [230, 368], resize: { width: [220], height: [215] } };

const FOLDED_RULES: WindowRules = { size: [230, 'auto'], place: [110, 50], margins: [25, 1, 6] };

export const FriendsPanel = (props: FriendsPanelProps) => {
  loadPanelArt('friends');
  const { friends } = props.controls;
  const readText = useWindowTexts();
  const friendsById = followSource(friends, (source) => source.friendsById);
  const requests = followSource(friends, (source) => source.requests);
  const hasRequests = () => requests().length > 0 || props.openSection === 'requests';
  const openSection = () => props.openSection ?? (isUprightPhone() ? 'friends' : undefined);
  const hasArrivals = followArrivals(friends, () => openSection() === 'friends');
  const openRules = () => (hasRequests() ? REQUESTS_RULES : OPEN_RULES);
  return (
    <Panel
      title={readText('friendlist.friends')}
      frame="blue"
      rules={props.openSection ? openRules() : FOLDED_RULES}
      phoneForm={isUprightPhone() ? 'screen' : undefined}
      onClose={props.onClose}
    >
      <TipFrame>
        <Show when={isUprightPhone()}>
          <FriendsTabs friends={friends} openSection={openSection()} onOpenSection={props.onOpenSection} />
        </Show>
        <FoldingSection
          name="friends"
          friends={friends}
          openSection={openSection()}
          hasArrivals={hasArrivals()}
          onOpen={props.onOpenSection}
        >
          <FriendList {...props} friendsById={friendsById()} />
        </FoldingSection>
        <Show when={hasRequests()}>
          <FoldingSection name="requests" friends={friends} openSection={openSection()} onOpen={props.onOpenSection}>
            <FriendRequests {...props} requests={requests()} />
          </FoldingSection>
        </Show>
        <FoldingSection name="search" friends={friends} openSection={openSection()} onOpen={props.onOpenSection}>
          <PlayerSearch {...props} friendsById={friendsById()} />
        </FoldingSection>
      </TipFrame>
    </Panel>
  );
};
