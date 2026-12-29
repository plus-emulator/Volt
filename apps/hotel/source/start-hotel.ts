import type { BundleLoader } from '@volt/assets';
import { ChatField, type ConnectionStatus, createContributions, showHotelInterface } from '@volt/interface';
import { HotelSession } from '@volt/session';
import { createSignal } from 'solid-js';
import { addPanelArt } from './add-panel-art.ts';
import { addStylesheet } from './add-stylesheet.ts';
import type { Connection } from './connection.ts';
import { createArtSources } from './create-art-sources.ts';
import { createFigureControls } from './figure-controls.ts';
import { loadFurnitureDescriber } from './furniture-describer.ts';
import { loadFurnitureNames } from './furniture-names.ts';
import { createHotelControls } from './hotel-controls.ts';
import { createHotelWorld } from './hotel-world.ts';
import { openPlugins } from './open-plugins.ts';
import { openSounds } from './open-sounds.ts';
import { createRoomStage } from './room-stage.ts';

interface HotelSources {
  readonly connection: Promise<Connection>;
  readonly loader: BundleLoader;
}

export const startHotel = async (container: Element, { connection, loader }: HotelSources): Promise<void> => {
  const { settings, socket } = await connection;
  const { assetUrl, furnitureIconUrl } = settings;
  addStylesheet(`${assetUrl}/packed/skin.css`);
  const address = new URLSearchParams(location.search);
  const world = createHotelWorld();
  addPanelArt(world, `${assetUrl}/packed`);
  const names = loadFurnitureNames(`${assetUrl}/packed/furniture-names.txt`);
  const loadDescriber = () =>
    loadFurnitureDescriber({ names, titlesUrl: `${assetUrl}/packed/furniture-titles.txt`, iconUrl: furnitureIconUrl });
  const [status, setStatus] = createSignal<ConnectionStatus>('connecting');
  const session = new HotelSession({
    socket,
    ticket: address.get('sso') ?? '',
    firstRoomId: Number(address.get('room')),
    world,
    onStatusChange: (newStatus) => {
      setStatus(newStatus);
    },
  });
  const artSources = createArtSources({ settings, groups: world.groups, loader, names, session });
  const figure = createFigureControls({ ...world, session, artSources });
  const stage = createRoomStage({ ...world, session, artSources, figure, loadDescriber });
  const chatField = new ChatField();
  const contributions = createContributions();
  const controls = createHotelControls({
    world,
    session,
    settings,
    artSources,
    figure,
    stage,
    connection: status,
    loadDescriber,
    chatField,
    contributions,
  });
  showHotelInterface(container, controls);
  stage.attachTo(container);
  void openSounds({ ...world, settings, furnitureSounds: stage.furnitureSounds });
  await openPlugins({ world, session, chatField, contributions, settings, stage, controls, names });
};
