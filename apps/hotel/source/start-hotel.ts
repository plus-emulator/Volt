import { ChatField, type ConnectionStatus, createContributions, showHotelInterface } from '@volt/interface';
import { HotelSession, type HotelWorld } from '@volt/session';
import { createSignal } from 'solid-js';
import { addStylesheet } from './add-stylesheet.ts';
import type { Connection } from './connection.ts';
import { createArtSources } from './create-art-sources.ts';
import { createFigureControls } from './figure-controls.ts';
import { type FurnitureNames, loadFurnitureNames } from './furniture-names.ts';
import { createHotelControls } from './hotel-controls.ts';
import type { HotelSettings } from './hotel-settings.ts';
import { createHotelTexts } from './hotel-texts.ts';
import { createHotelWorld } from './hotel-world.ts';
import { keepLoaded } from './keep-loaded.ts';
import { loadFirstRoomTexts } from './load-first-room-texts.ts';
import { createLoadingExtras } from './loading-extras.ts';
import { openPlugins } from './open-plugins.ts';
import { openSounds } from './open-sounds.ts';
import { RoomArt } from './room-art.ts';
import { createRoomStage } from './room-stage.ts';

const createDescriberLoader = ({ assetUrl, furnitureIconUrl }: HotelSettings, names: Promise<FurnitureNames>) =>
  keepLoaded(async () => {
    const { loadFurnitureDescriber } = await import('./furniture-describer.ts');
    const titlesUrl = `${assetUrl}/packed/furniture-titles.txt`;
    const posterTitlesUrl = `${assetUrl}/packed/poster-titles.txt`;
    return loadFurnitureDescriber({ names, titlesUrl, posterTitlesUrl, iconUrl: furnitureIconUrl });
  });

const LONG_WAIT_MILLISECONDS = 1000;

const announceMissingArt = ({ announcements }: Pick<HotelWorld, 'announcements'>): void =>
  announcements.add({
    kind: 'message',
    topic: '',
    title: 'The art could not be loaded',
    text: 'Furniture and avatars are drawn as plain shapes. Open the hotel from the website again to retry.',
    linkUrl: '',
    linkTitle: '',
  });

const readLinkedRoomId = (): number => {
  const roomId = Number(new URLSearchParams(location.search).get('room'));
  return Number.isInteger(roomId) && roomId > 0 ? roomId : 0;
};

export const startHotel = async (container: Element, { earlySocket, loader, settings }: Connection): Promise<void> => {
  const { assetUrl } = settings;
  addStylesheet(`${assetUrl}/packed/skin.css`);
  const world = createHotelWorld();
  void loader.failure.then(() => announceMissingArt(world));
  const firstRoomTexts = loadFirstRoomTexts(world, `${assetUrl}/packed`);
  const names = loadFurnitureNames(`${assetUrl}/packed/furniture-names.txt`);
  const loadDescriber = createDescriberLoader(settings, names);
  const loadingExtras = createLoadingExtras(`${assetUrl}/packed`);
  const [status, setStatus] = createSignal<ConnectionStatus>('connecting');
  const session = new HotelSession({
    earlySocket,
    firstRoomId: readLinkedRoomId(),
    world,
    onStatusChange: (newStatus) => {
      setStatus(newStatus);
      if (newStatus !== 'signedIn') loadingExtras.loadPhoto();
    },
  });
  setTimeout(() => {
    if (status() !== 'connecting') return;
    loadingExtras.loadPhoto();
    void loadingExtras.loadWaitingLines();
  }, LONG_WAIT_MILLISECONDS);
  const artSources = createArtSources({ settings, groups: world.groups, loader, names, session });
  const figure = createFigureControls({ ...world, session, artSources });
  const contributions = createContributions();
  const art = new RoomArt(artSources);
  const loadDresser = keepLoaded(async () => {
    const { loadFigureDresser } = await import('./load-figure-dresser.ts');
    return loadFigureDresser(artSources);
  });
  const parts = { session, settings, art, artSources, figure, loadDescriber, loadDresser, contributions };
  const stage = createRoomStage({ ...world, ...parts });
  const chatField = new ChatField();
  const controls = createHotelControls({
    ...parts,
    texts: createHotelTexts(`${assetUrl}/packed`),
    world,
    stage,
    connection: status,
    firstRoomTexts,
    waitingLines: loadingExtras.waitingLines,
    chatField,
  });
  showHotelInterface(container, controls);
  stage.attachTo(container);
  void openSounds({ ...world, settings, furnitureSounds: stage.furnitureSounds });
  await openPlugins({ world, session, chatField, contributions, settings, stage, controls, names });
};
