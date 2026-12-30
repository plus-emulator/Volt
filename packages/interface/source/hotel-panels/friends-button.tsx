import { FriendRequestCount } from '../friend-request-count/friend-request-count.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { PanelButton } from './panel-button.tsx';
import type { ToolbarToggles } from './panel-names.ts';

interface FriendsButtonProps extends ToolbarToggles {
  readonly friends: FriendsControls;
}

export const FriendsButton = (props: FriendsButtonProps) => (
  <PanelButton name="friends" iconAt={[0, 0]} titleKey="friend.bar.friends.title" toggles={props}>
    <FriendRequestCount controls={props.friends} />
  </PanelButton>
);
