import type { Player, Room } from '@volt/world';
import type { AnnouncementControls } from './announcement-controls.ts';
import type { AvatarControls } from './avatar-controls.ts';
import type { BadgeControls } from './badge-controls.ts';
import type { ChatField } from './chat-field.ts';
import type { Contributions } from './contributions.ts';
import type { FriendsControls } from './friends-controls.ts';
import type { GroupControls } from './group-controls.ts';
import type { ModerationControls } from './moderation-controls.ts';
import type { ProfileControls } from './profile-controls.ts';
import type { SafetyControls } from './safety-controls.ts';
import type { StaffControls } from './staff-controls.ts';
import type { TradeControls } from './trade-controls.ts';

export interface PeopleControls {
  readonly announcements: AnnouncementControls;
  readonly room: Room;
  readonly player: Player;
  readonly avatar: AvatarControls;
  readonly badges: BadgeControls;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly loadSignArt: () => void;
  readonly moderation: ModerationControls;
  readonly profile: ProfileControls;
  readonly safety: SafetyControls;
  readonly staff: StaffControls;
  readonly trade: TradeControls;
}
