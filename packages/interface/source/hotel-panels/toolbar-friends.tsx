import type { RoomVisit } from '@volt/world';
import { FriendBar } from '../friend-bar/friend-bar.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { FriendsButton } from './friends-button.tsx';
import type { ToolbarToggles } from './panel-names.ts';

interface ToolbarFriendsProps extends ToolbarToggles {
  readonly controls: HotelControls;
  readonly visit: RoomVisit;
  readonly onFindFriends: () => void;
}

export const ToolbarFriends = (props: ToolbarFriendsProps) => (
  <FriendBar
    controls={props.controls.friends}
    phase={props.visit.phase}
    preferences={props.controls.preferences}
    progress={props.controls.progress}
    onFindFriends={props.onFindFriends}
    onOpenProfile={props.controls.profile.open}
  >
    <FriendsButton {...props} />
  </FriendBar>
);
