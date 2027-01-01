import { FriendRequestCount } from '../friend-request-count/friend-request-count.tsx';
import { PanelButton } from './panel-button.tsx';
import type { ToolbarToggles } from '../panel-names.ts';
import type { HotelControls } from '../hotel-controls.ts';

interface FriendsButtonProps extends ToolbarToggles {
  readonly controls: Pick<HotelControls, 'friends'>;
}

export const FriendsButton = (props: FriendsButtonProps) => (
  <PanelButton name="friends" iconAt={[0, 0]} titleKey="friend.bar.friends.title" toggles={props}>
    <FriendRequestCount controls={props.controls.friends} />
  </PanelButton>
);
