import { ChatField, type ConnectionStatus, createContributions, showHotelInterface } from '@volt/interface';
import { HotelSession } from '@volt/session';
import { createSignal } from 'solid-js';
import { addStylesheet } from './add-stylesheet.ts';
import type { Connection } from './connection.ts';
import { createFigureControls } from './figure-controls.ts';
import { createHotelArt } from './hotel-art.ts';
import { createHotelControls } from './hotel-controls.ts';
import { createHotelTexts } from './hotel-texts.ts';
import { createHotelWorld } from './hotel-world.ts';
import { loadFirstRoomTexts } from './load-first-room-texts.ts';
import { createLoadingExtras } from './loading-extras.ts';
import { openPlugins } from './open-plugins.ts';
import { openSounds } from './open-sounds.ts';
import { createRoomStage } from './room-stage.ts';

const readLinkedRoomId = (): number => {
  const roomId = Number(new URLSearchParams(location.search).get('room'));
  return Number.isInteger(roomId) && roomId > 0 ? roomId : 0;
};

export const startHotel = async (container: Element, { earlySocket, loader, settings }: Connection): Promise<void> => {
  const { assetUrl } = settings;
  addStylesheet(`${assetUrl}/packed/skin.css`);
  const world = createHotelWorld();
  const firstRoomTexts = loadFirstRoomTexts(world, `${assetUrl}/packed`);
  const [status, setStatus] = createSignal<ConnectionStatus>('connecting');
  const loadingExtras = createLoadingExtras(`${assetUrl}/packed`, status);
  const session = new HotelSession({
    earlySocket,
    firstRoomId: readLinkedRoomId(),
    world,
    onStatusChange: (newStatus) => {
      setStatus(newStatus);
      if (newStatus !== 'signedIn') loadingExtras.loadPhoto();
    },
  });
  const hotelArt = createHotelArt({ loader, session, settings, world });
  const figure = createFigureControls({ ...world, ...hotelArt, session });
  const contributions = createContributions();
  const parts = { ...hotelArt, session, settings, figure, contributions };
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
  await openPlugins({ world, session, chatField, contributions, settings, stage, controls });
};
