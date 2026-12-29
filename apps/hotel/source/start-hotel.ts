import { ChatField, type ConnectionStatus, createContributions, showHotelInterface } from '@volt/interface';
import { HotelSession } from '@volt/session';
import { createSignal } from 'solid-js';
import { createArtSources } from './create-art-sources.ts';
import { loadFurnitureDescriber } from './furniture-describer.ts';
import { loadFurnitureNames } from './furniture-names.ts';
import { createHotelControls } from './hotel-controls.ts';
import { loadHotelSettings } from './hotel-settings.ts';
import { createHotelWorld } from './hotel-world.ts';
import { openPlugins } from './open-plugins.ts';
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
  const artSources = createArtSources({ assetUrl, groups: world.groups, names, session });
  const stage = createRoomStage({ ...world, session, artSources, loadDescriber });
  const chatField = new ChatField();
  const contributions = createContributions();
  const controls = createHotelControls({
    world,
    session,
    settings,
    artSources,
    stage,
    connection,
    loadDescriber,
    chatField,
    contributions,
  });
  showHotelInterface(container, controls);
  stage.attachTo(container);
  await openPlugins({
    warehouse: controls.warehouse.warehouse,
    world,
    session,
    chatField,
    contributions,
    settings,
    stage,
  });
};
