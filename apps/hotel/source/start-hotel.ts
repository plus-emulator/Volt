import { BundleLoader } from '@volt/assets';
import { type ConnectionStatus, showHotelInterface } from '@volt/interface';
import { HotelSession, type HotelWorld } from '@volt/session';
import { Catalogue, Inventory, Navigator, Player, Purse, Room } from '@volt/world';
import { createSignal } from 'solid-js';
import { createCatalogueControls } from './catalogue-controls.ts';
import { loadFurnitureDescriber } from './furniture-describer.ts';
import { loadFurnitureNames } from './furniture-names.ts';
import { loadHotelSettings } from './hotel-settings.ts';
import { createNavigatorControls } from './navigator-controls.ts';
import { type ArtSources, loadWardrobe } from './room-art.ts';
import { createRoomStage } from './room-stage.ts';

const createWorld = (): HotelWorld => ({
  room: new Room(),
  inventory: new Inventory(),
  navigator: new Navigator(),
  catalogue: new Catalogue(),
  player: new Player(),
  purse: new Purse(),
});

export const startHotel = async (container: Element): Promise<void> => {
  const { assetUrl, furnitureIconUrl, imageUrl, socketUrl } = await loadHotelSettings();
  const address = new URLSearchParams(location.search);
  const firstRoomId = Number(address.get('room'));
  const world = createWorld();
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
  const { attachTo, building, view } = createRoomStage({ ...world, session, artSources, loadDescriber });
  showHotelInterface(container, {
    room: world.room,
    connection,
    avatar: session.avatar,
    navigation: createNavigatorControls(world.navigator, session),
    building,
    shop: createCatalogueControls({ ...world, session, artSources, imageUrl, loadDescriber }),
    view,
  });
  attachTo(container);
};
