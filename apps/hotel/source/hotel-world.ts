import type { HotelWorld } from '@volt/session';
import {
  Announcements,
  Badges,
  Breeding,
  Camera,
  Catalogue,
  ChatHistory,
  Closet,
  Club,
  Companions,
  Conversations,
  DragonAdoption,
  Effects,
  createWiredRoom,
  FirstVisit,
  Friends,
  Forums,
  FurnitureContents,
  GroupInvitations,
  GroupMembers,
  Groups,
  Guidance,
  Habbicons,
  HelpDesk,
  HiddenWords,
  HotelCampaigns,
  HotelNews,
  Inventory,
  Music,
  Marketplace,
  Navigator,
  NewcomerGifts,
  NewThings,
  OpenForum,
  Ownership,
  OwnSanctions,
  Player,
  PluginMessages,
  Preferences,
  Profile,
  Progress,
  Purse,
  Quizzes,
  RaidProtection,
  Reports,
  Resolutions,
  Room,
  Snowstorm,
  SoundCues,
  StaffDesk,
  Recycler,
  Rentals,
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
} from '@volt/world';

const createShopWorld = (): Pick<
  HotelWorld,
  'catalogue' | 'dragonAdoption' | 'marketplace' | 'recycler' | 'rentals' | 'targetedOffers' | 'warehouse'
> => ({
  catalogue: new Catalogue(),
  dragonAdoption: new DragonAdoption(),
  marketplace: new Marketplace(),
  recycler: new Recycler(),
  rentals: new Rentals(),
  targetedOffers: new TargetedOffers(),
  warehouse: new Warehouse(),
});

const createWiredWorld = (room: Room): Pick<HotelWorld, 'wired' | 'wiredChests' | 'wiredMenu' | 'wiredRoom'> => ({
  wired: new Wired(room),
  wiredChests: new WiredChests(room),
  wiredMenu: new WiredMenu(room),
  wiredRoom: createWiredRoom(room),
});

const createCampaignWorld = (
  room: Room,
): Pick<HotelWorld, 'hotelCampaigns' | 'hotelNews' | 'resolutions' | 'roomCompetition'> => ({
  hotelCampaigns: new HotelCampaigns(),
  hotelNews: new HotelNews(),
  resolutions: new Resolutions(room),
  roomCompetition: new RoomCompetition(room),
});

const createGroupWorld = (): Pick<
  HotelWorld,
  'forums' | 'groupInvitations' | 'groupMembers' | 'groups' | 'openForum'
> => ({
  forums: new Forums(),
  groupInvitations: new GroupInvitations(),
  groupMembers: new GroupMembers(),
  groups: new Groups(),
  openForum: new OpenForum(),
});

const createNewcomerWorld = (): Pick<HotelWorld, 'guidance' | 'newcomerGifts'> => ({
  guidance: new Guidance(),
  newcomerGifts: new NewcomerGifts(),
});

const createRoomWorld = (): Pick<HotelWorld, 'ownership' | 'preferences' | 'raidProtection' | 'room'> => {
  const room = new Room();
  const preferences = new Preferences();
  preferences.subscribe(() => room.followPlayTest(preferences.wired.isWiredPlayTest));
  return { ownership: new Ownership(), preferences, raidProtection: new RaidProtection(), room };
};

const createSafetyWorld = (
  room: Room,
): Pick<
  HotelWorld,
  'blockList' | 'helpDesk' | 'hiddenWords' | 'ownSanctions' | 'quizzes' | 'reports' | 'staffDesk'
> => ({
  blockList: room.blockList,
  helpDesk: new HelpDesk(),
  hiddenWords: new HiddenWords(),
  ownSanctions: new OwnSanctions(),
  quizzes: new Quizzes(),
  reports: new Reports(),
  staffDesk: new StaffDesk(),
});

export const createHotelWorld = (): HotelWorld => {
  const player = new Player();
  const roomWorld = createRoomWorld();
  const { room } = roomWorld;
  return {
    ...createShopWorld(),
    ...createWiredWorld(room),
    ...createCampaignWorld(room),
    ...createGroupWorld(),
    ...createNewcomerWorld(),
    ...roomWorld,
    ...createSafetyWorld(room),
    announcements: new Announcements(),
    badges: new Badges(player),
    breeding: new Breeding(room, player),
    camera: new Camera(room),
    chatHistory: new ChatHistory(room),
    club: new Club(),
    closet: new Closet(),
    companions: new Companions(),
    contents: new FurnitureContents(room),
    conversations: new Conversations(),
    effects: new Effects(),
    firstVisit: new FirstVisit(),
    friends: new Friends(),
    habbicons: new Habbicons(),
    inventory: new Inventory(),
    music: new Music(room),
    navigator: new Navigator(),
    newThings: new NewThings(),
    player,
    pluginMessages: new PluginMessages(),
    profile: new Profile(),
    progress: new Progress(),
    purse: new Purse(),
    snowstorm: new Snowstorm(),
    soundCues: new SoundCues(),
    roomEvents: new RoomEvents(),
    roomPolls: new RoomPolls(room),
    roomReputation: new RoomReputation(),
    trade: new Trade(player),
    videoScreen: new VideoScreen(),
  };
};
