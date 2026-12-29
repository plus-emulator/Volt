import type { BundleLoader } from '@volt/assets';
import { ChatField, type ConnectionStatus, createContributions, showHotelInterface } from '@volt/interface';
import { HotelSession, type HotelWorld } from '@volt/session';
import { createSignal } from 'solid-js';
import { addPanelArt } from './add-panel-art.ts';
import { addStylesheet } from './add-stylesheet.ts';
import type { Connection } from './connection.ts';
import { createArtSources } from './create-art-sources.ts';
import { createFigureControls } from './figure-controls.ts';
import { type FurnitureNames, loadFurnitureNames } from './furniture-names.ts';
import { createHotelControls } from './hotel-controls.ts';
import type { HotelSettings } from './hotel-settings.ts';
import { createHotelWorld } from './hotel-world.ts';
import { keepLoaded } from './keep-loaded.ts';
import { openPlugins } from './open-plugins.ts';
import { openSounds } from './open-sounds.ts';
import { createRoomStage } from './room-stage.ts';

interface HotelSources extends Connection {
  readonly loader: BundleLoader;
}

const createDescriberLoader = ({ assetUrl, furnitureIconUrl }: HotelSettings, names: Promise<FurnitureNames>) =>
  keepLoaded(async (onFailure) => {
    const { loadFurnitureDescriber } = await import('./furniture-describer.ts');
    const titlesUrl = `${assetUrl}/packed/furniture-titles.txt`;
    return loadFurnitureDescriber({ names, titlesUrl, iconUrl: furnitureIconUrl, onFailure });
  });

const takeTicket = (address: URL): string => {
  const ticket = address.searchParams.get('sso') ?? '';
  address.searchParams.delete('sso');
  history.replaceState(null, '', address);
  return ticket;
};

const announceMissingArt = ({ announcements }: Pick<HotelWorld, 'announcements'>): void =>
  announcements.add({
    kind: 'message',
    topic: '',
    title: 'The art could not be loaded',
    text: 'Furniture and avatars are drawn as plain shapes. Open the hotel from the website again to retry.',
    linkUrl: '',
    linkTitle: '',
  });

export const startHotel = async (container: Element, { loader, settings, socket }: HotelSources): Promise<void> => {
  const { assetUrl } = settings;
  addStylesheet(`${assetUrl}/packed/skin.css`);
  const address = new URL(location.href);
  const world = createHotelWorld();
  void loader.failure.then(() => announceMissingArt(world));
  addPanelArt(world, `${assetUrl}/packed`);
  const names = loadFurnitureNames(`${assetUrl}/packed/furniture-names.txt`);
  const loadDescriber = createDescriberLoader(settings, names);
  const [status, setStatus] = createSignal<ConnectionStatus>('connecting');
  const session = new HotelSession({
    socket,
    ticket: takeTicket(address),
    firstRoomId: Number(address.searchParams.get('room')),
    world,
    onStatusChange: (newStatus) => {
      setStatus(newStatus);
    },
  });
  const artSources = createArtSources({ settings, groups: world.groups, loader, names, session });
  const figure = createFigureControls({ ...world, session, artSources });
  const contributions = createContributions();
  const stage = createRoomStage({ ...world, contributions, session, artSources, figure, loadDescriber });
  const chatField = new ChatField();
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
