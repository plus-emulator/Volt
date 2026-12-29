import type {
  Badges,
  Catalogue,
  Closet,
  Companions,
  FurnitureContents,
  Inventory,
  Navigator,
  Ownership,
  Player,
  PluginMessages,
  Profile,
  Purse,
  Room,
  Trade,
  Warehouse,
  Wired,
} from '@volt/world';
import type { AnnouncementsWorld } from './apply-announcements-packet.ts';
import type { FriendsWorld } from './apply-friends-packet.ts';
import type { GroupsWorld } from './apply-groups-packet.ts';

export interface HotelWorld extends AnnouncementsWorld, FriendsWorld, GroupsWorld {
  readonly badges: Badges;
  readonly catalogue: Catalogue;
  readonly closet: Closet;
  readonly companions: Companions;
  readonly contents: FurnitureContents;
  readonly inventory: Inventory;
  readonly navigator: Navigator;
  readonly ownership: Ownership;
  readonly player: Player;
  readonly pluginMessages: PluginMessages;
  readonly profile: Profile;
  readonly purse: Purse;
  readonly room: Room;
  readonly trade: Trade;
  readonly warehouse: Warehouse;
  readonly wired: Wired;
}
