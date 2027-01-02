import { ChatField, type ConnectionStatus, createContributions, showHotelInterface } from '@volt/interface';
import { HotelSession } from '@volt/session';
import { createSignal } from 'solid-js';
import { addStylesheet } from './hotel-files/add-stylesheet.ts';
import { startArrowWalking } from './interaction/arrow-walking.ts';
import type { Connection } from './connection.ts';
import { createFigureControls } from './controls/figure-controls.ts';
import { createHotelArt } from './hotel-art.ts';
import { createHotelControls } from './controls/hotel-controls.ts';
import { createHotelTexts } from './hotel-files/hotel-texts.ts';
import { createHotelWorld } from './hotel-world.ts';
import { isId } from './links/is-id.ts';
import { loadFirstRoomTexts } from './load-first-room-texts.ts';
import { createLoadingExtras } from './loading-extras.ts';
import { openPlugins } from './open-plugins.ts';
import { openSounds } from './sounds/open-sounds.ts';
import { startRoomRules } from './room-rules/room-rules.ts';
import { createRoomStage } from './controls/room-stage.ts';
import { SongPreviewer } from './sounds/song-previewer.ts';
import { startTheme } from './controls/theme-controls.ts';

const readLinkedRoomId = (): number => {
  const askedRoom = new URLSearchParams(location.search).get('room') ?? '';
  return isId(askedRoom) ? Number(askedRoom) : 0;
};

export const startHotel = (container: Element, { earlySocket, loader, settings }: Connection): void => {
  const { assetUrl } = settings;
  addStylesheet(`${assetUrl}/packed/skin.css`);
  addStylesheet(`${assetUrl}/packed/bubbles/bubbles.css`);
  const world = createHotelWorld();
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
  const firstRoomTexts = loadFirstRoomTexts(world.room, session, `${assetUrl}/packed`);
  const hotelArt = createHotelArt({ loader, session, settings, world });
  const figure = createFigureControls({ ...world, ...hotelArt, session });
  const contributions = createContributions();
  const texts = createHotelTexts(`${assetUrl}/packed`);
  const parts = { ...hotelArt, session, settings, figure, contributions, texts };
  const stage = createRoomStage({ ...world, ...parts });
  const music = { music: world.music, commands: session.music, previewer: new SongPreviewer(world.room) };
  const chatField = new ChatField();
  const controls = createHotelControls({
    ...parts,
    world,
    music,
    stage,
    connection: status,
    firstRoomTexts,
    waitingLines: loadingExtras.waitingLines,
    chatField,
    arrowWalking: startArrowWalking({ chatField, session, world }),
    theme: startTheme(settings.themes),
  });
  startRoomRules({ campaigns: controls.campaigns, contributions, session, stage, world });
  showHotelInterface(container, controls);
  stage.attachTo(container);
  void openSounds({ ...world, session, music, settings, furnitureSounds: stage.furnitureSounds });
  void openPlugins({ world, session, chatField, contributions, settings, stage, controls });
};
