import type { RoomVisit } from '@volt/world';
import { FriendBar } from '../friend-bar/friend-bar.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';
import { FriendsButton } from './friends-button.tsx';
import type { ToolbarToggles } from './panel-names.ts';

interface ToolbarFriendsProps extends ToolbarToggles {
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
    onFindFriends={props.onFindFriends}
    onOpenProfile={props.profile.open}
  >
    <FriendsButton {...props} />
  </FriendBar>
);
