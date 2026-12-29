import { ChatField, type ConnectionStatus, createContributions, showHotelInterface } from '@volt/interface';
import { HotelSession } from '@volt/session';
import { createSignal } from 'solid-js';
import { addPanelArt } from './add-panel-art.ts';
import { addStylesheet } from './add-stylesheet.ts';
import { createArtSources } from './create-art-sources.ts';
import { createFigureControls } from './figure-controls.ts';
import { loadFurnitureDescriber } from './furniture-describer.ts';
import { loadFurnitureNames } from './furniture-names.ts';
import { createHotelControls } from './hotel-controls.ts';
import { loadHotelSettings } from './hotel-settings.ts';
import { createHotelWorld } from './hotel-world.ts';
import { openPlugins } from './open-plugins.ts';
import { openSounds } from './open-sounds.ts';
import { createRoomStage } from './room-stage.ts';

export const startHotel = async (container: Element): Promise<void> => {
  const settings = await loadHotelSettings();
  const { assetUrl, furnitureIconUrl, imageUrl, socketUrl } = settings;
  addStylesheet(`${assetUrl}/packed/skin.css`);
  const address = new URLSearchParams(location.search);
  const world = createHotelWorld();
  addPanelArt(world.wired, ({ opened }) => opened !== undefined, `${assetUrl}/packed/wired.css`);
  addPanelArt(world.forums, ({ isOpen }) => isOpen, `${assetUrl}/packed/forums.css`);
  addPanelArt(
    world.ownership,
    ({ occupiedTiles }) => occupiedTiles !== undefined,
    `${assetUrl}/packed/floor-editor.css`,
  );
  addPanelArt(world.contents, ({ shown }) => shown !== undefined, `${assetUrl}/packed/furniture.css`);
  addPanelArt(world.progress, ({ achievements }) => achievements !== undefined, `${assetUrl}/packed/progress.css`);
  const names = loadFurnitureNames(`${assetUrl}/packed/furniture-names.txt`);
  const loadDescriber = () =>
    loadFurnitureDescriber({ names, titlesUrl: `${assetUrl}/packed/furniture-titles.txt`, iconUrl: furnitureIconUrl });
  const [connection, setConnection] = createSignal<ConnectionStatus>('connecting');
  const session = new HotelSession({
    socketUrl,
    ticket: address.get('sso') ?? '',
    firstRoomId: Number(address.get('room')),
    world,
    onStatusChange: (status) => {
      setConnection(status);
    },
  });
  const artSources = createArtSources({ assetUrl, imageUrl, groups: world.groups, names, session });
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
    connection,
    loadDescriber,
    chatField,
    contributions,
  });
  showHotelInterface(container, controls);
  stage.attachTo(container);
  void openSounds({ ...world, settings, furnitureSounds: stage.furnitureSounds });
  await openPlugins({ world, session, chatField, contributions, settings, stage, controls, names });
};
