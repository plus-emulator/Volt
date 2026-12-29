import { lazy, Loading, Show } from 'solid-js';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { RoomView } from '../room-view.ts';
import type { SafetyControls } from '../safety-controls.ts';

const FriendsPanel = lazy(() => import('../friends-panel/friends-panel.tsx'), { export: 'FriendsPanel' });

interface OpenFriendsProps {
  readonly friends: FriendsControls;
  readonly contributions: Contributions;
  readonly habbicons: HabbiconControls;
  readonly profile: ProfileControls;
  readonly safety: SafetyControls;
  readonly view: RoomView;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export const OpenFriends = (props: OpenFriendsProps) => (
  <Loading>
    <Show when={props.isOpen}>
      <FriendsPanel
        controls={props.friends}
        contributions={props.contributions}
        habbicons={props.habbicons}
        onOpenProfile={props.profile.open}
        onReport={({ id, name }) => props.safety.reports.start({ kind: 'friend', accountId: id, name })}
        loadPortrait={props.view.loadPortrait}
        onClose={props.onClose}
      />
    </Show>
  </Loading>
);
