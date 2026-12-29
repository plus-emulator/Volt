import { BundleLoader } from '@volt/assets';
import { type ConnectionStatus, showHotelInterface } from '@volt/interface';
import { HotelSession, type HotelWorld } from '@volt/session';
import {
  Announcements,
  Badges,
  Catalogue,
  Conversations,
  Friends,
  Inventory,
  Navigator,
  Ownership,
  Player,
  Profile,
  Purse,
  Room,
  Trade,
} from '@volt/world';
import { createSignal } from 'solid-js';
import { createBadgeControls } from './badge-controls.ts';
import { createCatalogueControls } from './catalogue-controls.ts';
import { loadFurnitureDescriber } from './furniture-describer.ts';
import { loadFurnitureNames } from './furniture-names.ts';
import { loadHotelSettings } from './hotel-settings.ts';
import { loadMessageTexts } from './message-texts.ts';
import { createNavigatorControls } from './navigator-controls.ts';
import { type ArtSources, loadWardrobe } from './room-art.ts';
import { createRoomStage } from './room-stage.ts';

const createWorld = (player: Player): HotelWorld => ({
  room: new Room(),
  inventory: new Inventory(),
  navigator: new Navigator(),
  ownership: new Ownership(),
  catalogue: new Catalogue(),
  friends: new Friends(),
  conversations: new Conversations(),
  player,
  purse: new Purse(),
  trade: new Trade(player),
  badges: new Badges(),
  announcements: new Announcements(),
  profile: new Profile(),
});

export const startHotel = async (container: Element): Promise<void> => {
  const { assetUrl, furnitureIconUrl, imageUrl, socketUrl } = await loadHotelSettings();
  const address = new URLSearchParams(location.search);
  const firstRoomId = Number(address.get('room'));
  const world = createWorld(new Player());
  const names = loadFurnitureNames(`${assetUrl}/packed/furniture-names.txt`);
  const loadDescriber = () =>
    loadFurnitureDescriber({ names, titlesUrl: `${assetUrl}/packed/furniture-titles.txt`, iconUrl: furnitureIconUrl });
  const [connection, setConnection] = createSignal<ConnectionStatus>('connecting');
  const session = new HotelSession({
    socketUrl,
    ticket: address.get('sso') ?? '',
    world,
    onStatusChange: (status) => {
      if (status === 'signedIn' && firstRoomId > 0) session.enterRoom(firstRoomId);
      setConnection(status);
    },
  });
  const artSources: ArtSources = {
    assetUrl,
    loader: new BundleLoader(),
    names,
    wardrobe: loadWardrobe(`${assetUrl}/packed/wardrobe.json`),
  };
  const { attachTo, building, selection, view } = createRoomStage({ ...world, session, artSources, loadDescriber });
  showHotelInterface(container, {
    announcements: {
      announcements: world.announcements,
      loadMessageTexts: () => loadMessageTexts(`${assetUrl}/packed/message-texts.txt`),
    },
    room: world.room,
    connection,
    player: world.player,
    avatar: session.avatar,
    moderation: session.moderation,
    badges: createBadgeControls({ badges: world.badges, session, assetUrl, imageUrl }),
    profile: { profile: world.profile, open: session.profile.open },
    trade: { trade: world.trade, commands: session.trade },
    selection,
    navigation: createNavigatorControls({ ...world, session, imageUrl }),
    building,
    friends: session.friends,
    ownership: session.ownership,
    shop: createCatalogueControls({ ...world, session, artSources, imageUrl, loadDescriber }),
    view,
  });
  attachTo(container);
};
