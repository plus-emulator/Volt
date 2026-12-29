import type { HotelWorld } from '@volt/session';
import {
  Announcements,
  Badges,
  Catalogue,
  Closet,
  Companions,
  Conversations,
  Friends,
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
} from '@volt/world';

export const createHotelWorld = (): HotelWorld => {
  const player = new Player();
  const room = new Room();
  return {
    announcements: new Announcements(),
    badges: new Badges(),
    catalogue: new Catalogue(),
    closet: new Closet(),
    companions: new Companions(),
    contents: new FurnitureContents(room),
    conversations: new Conversations(),
    friends: new Friends(),
    inventory: new Inventory(),
    navigator: new Navigator(),
    ownership: new Ownership(),
    player,
    pluginMessages: new PluginMessages(),
    profile: new Profile(),
    purse: new Purse(),
    room,
    trade: new Trade(player),
    warehouse: new Warehouse(),
  };
};
