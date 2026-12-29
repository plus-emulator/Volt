import type { RoomVisit } from '@volt/world';
import { FriendBar } from '../friend-bar/friend-bar.tsx';
import { FriendRequestCount } from '../friend-request-count/friend-request-count.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';
import { PanelButton } from './panel-button.tsx';
import type { PanelToggles } from './panel-names.ts';

interface ToolbarFriendsProps extends PanelToggles {
  readonly friends: FriendsControls;
  readonly profile: ProfileControls;
  readonly progress: ProgressControls;
  readonly view: RoomView;
  readonly visit: RoomVisit;
  readonly onFindFriends: () => void;
}

export const ToolbarFriends = (props: ToolbarFriendsProps) => (
  <FriendBar
    controls={props.friends}
    phase={props.visit.phase}
    progress={props.progress}
    loadPortrait={props.view.loadPortrait}
    onFindFriends={props.onFindFriends}
    onOpenProfile={props.profile.open}
  >
    <PanelButton name="friends" title="Friends" toggles={props}>
      <FriendRequestCount controls={props.friends} />
    </PanelButton>
  </FriendBar>
);
