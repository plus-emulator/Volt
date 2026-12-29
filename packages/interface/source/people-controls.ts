import type { Player, Room } from '@volt/world';
import type { AvatarControls } from './avatar-controls.ts';
import type { FriendsControls } from './friends-controls.ts';
import type { ModerationControls } from './moderation-controls.ts';
import type { TradeControls } from './trade-controls.ts';

export interface PeopleControls {
  readonly room: Room;
  readonly player: Player;
  readonly avatar: AvatarControls;
  readonly friends: FriendsControls;
  readonly moderation: ModerationControls;
  readonly trade: TradeControls;
}
