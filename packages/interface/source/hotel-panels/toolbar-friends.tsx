import type { RoomVisit } from '@volt/world';
import { FriendBar } from '../friend-bar/friend-bar.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { FriendsButton } from './friends-button.tsx';
import type { ToolbarToggles } from '../panel-names.ts';

interface ToolbarFriendsProps extends ToolbarToggles {
  readonly controls: Pick<HotelControls, 'badges' | 'friends' | 'preferences' | 'profile' | 'progress'>;
  readonly visit: RoomVisit;
  readonly onFindFriends: () => void;
}

export const ToolbarFriends = (props: ToolbarFriendsProps) => (
  <FriendBar controls={props.controls} phase={props.visit.phase} onFindFriends={props.onFindFriends}>
    <FriendsButton {...props} />
  </FriendBar>
);
