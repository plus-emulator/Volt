import { BundleLoader } from '@volt/assets';
import { type ConnectionStatus, showHotelInterface } from '@volt/interface';
import { HotelSession } from '@volt/session';
import { createSignal } from 'solid-js';
import { loadFurnitureDescriber } from './furniture-describer.ts';
import { loadFurnitureNames } from './furniture-names.ts';
import { createHotelControls } from './hotel-controls.ts';
import { loadHotelSettings } from './hotel-settings.ts';
import { createHotelWorld } from './hotel-world.ts';
import { type ArtSources, loadWardrobe } from './room-art.ts';
import { createRoomStage } from './room-stage.ts';

export const startHotel = async (container: Element): Promise<void> => {
  const settings = await loadHotelSettings();
  const { assetUrl, furnitureIconUrl, socketUrl } = settings;
  const address = new URLSearchParams(location.search);
  const firstRoomId = Number(address.get('room'));
  const world = createHotelWorld();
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
  const stage = createRoomStage({ ...world, session, artSources, loadDescriber });
  showHotelInterface(
    container,
    createHotelControls({ world, session, settings, artSources, stage, connection, loadDescriber }),
  );
  stage.attachTo(container);
};
