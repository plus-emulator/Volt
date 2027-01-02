import type {
  Badges,
  Breeding,
  Camera,
  Catalogue,
  ChatHistory,
  Closet,
  Club,
  Companions,
  DragonAdoption,
  Effects,
  FirstVisit,
  FurnitureContents,
  Guidance,
  Habbicons,
  HiddenWords,
  HelpDesk,
  HotelCampaigns,
  HotelNews,
  Inventory,
  Music,
  Marketplace,
  Navigator,
  NewcomerGifts,
  NewThings,
  Ownership,
  Player,
  PluginMessages,
  Preferences,
  Profile,
  Snowstorm,
  StaffDesk,
  Purse,
  RaidProtection,
  Recycler,
  Rentals,
  Resolutions,
  Room,
  RoomCompetition,
  RoomEvents,
  RoomPolls,
  RoomReputation,
  TargetedOffers,
  Trade,
  VideoScreen,
  Warehouse,
  Wired,
  WiredChests,
  WiredMenu,
  WiredRoom,
} from '@volt/world';
import type { AnnouncementsWorld } from './apply-announcements-packet.ts';
import type { ForumsWorld } from './apply-forums-packet.ts';
import type { FriendsWorld } from './apply-friends-packet.ts';
import type { GroupsWorld } from './apply-groups-packet.ts';
import type { ProgressWorld } from './apply-progress-packet.ts';
import type { SafetyWorld } from './apply-safety-packet.ts';
import type { SoundCuesWorld } from './give-sound-cue.ts';

export interface HotelWorld
  extends AnnouncementsWorld,
    ForumsWorld,
    FriendsWorld,
    GroupsWorld,
    ProgressWorld,
    SafetyWorld,
    SoundCuesWorld {
  readonly badges: Badges;
  readonly breeding: Breeding;
  readonly camera: Camera;
  readonly catalogue: Catalogue;
  readonly chatHistory: ChatHistory;
  readonly club: Club;
  readonly closet: Closet;
  readonly companions: Companions;
  readonly contents: FurnitureContents;
  readonly dragonAdoption: DragonAdoption;
  readonly effects: Effects;
  readonly firstVisit: FirstVisit;
  readonly guidance: Guidance;
  readonly habbicons: Habbicons;
  readonly hiddenWords: HiddenWords;
  readonly hotelCampaigns: HotelCampaigns;
  readonly helpDesk: HelpDesk;
  readonly hotelNews: HotelNews;
  readonly inventory: Inventory;
  readonly music: Music;
  readonly marketplace: Marketplace;
  readonly navigator: Navigator;
  readonly newcomerGifts: NewcomerGifts;
  readonly newThings: NewThings;
  readonly ownership: Ownership;
  readonly player: Player;
  readonly pluginMessages: PluginMessages;
  readonly preferences: Preferences;
  readonly profile: Profile;
  readonly snowstorm: Snowstorm;
  readonly staffDesk: StaffDesk;
  readonly purse: Purse;
  readonly raidProtection: RaidProtection;
  readonly recycler: Recycler;
  readonly rentals: Rentals;
  readonly resolutions: Resolutions;
  readonly room: Room;
  readonly roomCompetition: RoomCompetition;
  readonly roomEvents: RoomEvents;
  readonly roomPolls: RoomPolls;
  readonly roomReputation: RoomReputation;
  readonly targetedOffers: TargetedOffers;
  readonly trade: Trade;
  readonly videoScreen: VideoScreen;
  readonly warehouse: Warehouse;
  readonly wired: Wired;
  readonly wiredChests: WiredChests;
  readonly wiredMenu: WiredMenu;
  readonly wiredRoom: WiredRoom;
}
