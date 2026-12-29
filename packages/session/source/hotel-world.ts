import type {
  Badges,
  Catalogue,
  ChatHistory,
  Closet,
  Companions,
  FurnitureContents,
  Inventory,
  Music,
  Navigator,
  Ownership,
  Player,
  PluginMessages,
  Preferences,
  Profile,
  StaffDesk,
  Trade,
  Warehouse,
  Wired,
} from '@volt/world';
import type { AnnouncementsWorld } from './apply-announcements-packet.ts';
import type { FriendsWorld } from './apply-friends-packet.ts';
import type { GroupsWorld } from './apply-groups-packet.ts';
import type { ProgressWorld } from './apply-progress-packet.ts';
import type { SafetyWorld } from './apply-safety-packet.ts';
import type { SoundCuesWorld } from './give-sound-cue.ts';

export interface HotelWorld
  extends AnnouncementsWorld,
    FriendsWorld,
    GroupsWorld,
    ProgressWorld,
    SafetyWorld,
    SoundCuesWorld {
  readonly badges: Badges;
  readonly catalogue: Catalogue;
  readonly chatHistory: ChatHistory;
  readonly closet: Closet;
  readonly companions: Companions;
  readonly contents: FurnitureContents;
  readonly inventory: Inventory;
  readonly music: Music;
  readonly navigator: Navigator;
  readonly ownership: Ownership;
  readonly player: Player;
  readonly pluginMessages: PluginMessages;
  readonly preferences: Preferences;
  readonly profile: Profile;
  readonly staffDesk: StaffDesk;
  readonly trade: Trade;
  readonly warehouse: Warehouse;
  readonly wired: Wired;
}
