import type {
  BuildingControls,
  ContentsControls,
  Contributions,
  FigureControls,
  KeptSwitch,
  LinkControls,
  RoomLighting,
  RoomPicking,
  RoomSelection as SelectionControls,
  RoomView,
} from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { HotelSession, HotelWorld } from '@volt/session';
import type { Accessor } from 'solid-js';
import { createBuildingControls } from './building-controls.ts';
import { createContentsControls } from './contents-controls.ts';
import { createKeptSwitch } from '../kept-choices/create-kept-switch.ts';
import { dressRoom } from '../room-view/dress-room.ts';
import { FurnitureUser } from '../interaction/furniture-user.ts';
import { createFurniturePanel } from '../interaction/furniture-panel.ts';
import type { HotelArt } from '../hotel-art.ts';
import { createInterfaceRequests, type InterfaceRequests } from './interface-requests.ts';
import type { HotelSettings } from '../hotel-files/hotel-settings.ts';
import type { HotelTexts } from '../hotel-files/hotel-texts.ts';
import { lightRoom } from '../room-view/light-room.ts';
import { createLinks } from '../links/create-links.ts';
import { RoomBuilder } from '../interaction/room-builder.ts';
import { RoomPicker } from '../interaction/room-picker.ts';
import { RoomPointer } from '../interaction/room-pointer.ts';
import { RoomSelection } from '../interaction/room-selection.ts';
import { RoomClicks } from '../interaction/room-clicks.ts';
import type { RoomCanvas } from '../room-view/room-canvas.ts';
import { createRoomView } from '../room-view/room-view.ts';
import type { RoomZoom } from '../room-view/room-zoom.ts';

const NO_PLAYER = 0;

interface StageSources extends HotelArt, HotelWorld {
  readonly contributions: Contributions;
  readonly figure: FigureControls;
  readonly session: HotelSession;
  readonly settings: HotelSettings;
  readonly texts: HotelTexts;
}

export interface RoomStage extends InterfaceRequests {
  readonly clickAvatar: RoomClicks['clickAvatar'];
  readonly clickThrough: KeptSwitch;
  readonly furnitureSounds: RoomScene['furnitureSounds'];
  readonly links: LinkControls;
  readonly building: BuildingControls;
  readonly contents: ContentsControls;
  readonly lighting: RoomLighting;
  readonly picking: RoomPicking;
  readonly selection: SelectionControls;
  readonly view: RoomView;
  readonly builder: Pick<RoomBuilder, 'carriers' | 'carryNew' | 'companionMover' | 'heldFurniture'>;
  readonly pixelSize: Accessor<number>;
  readonly zoom: RoomZoom;
  readonly canvas: Pick<RoomCanvas, 'copier' | 'element' | 'locateViewpoint' | 'takePicture'>;
  readonly attachTo: (container: Element) => void;
}

export const createRoomStage = (sources: StageSources): RoomStage => {
  const { art, inventory, player, preferences, room, session, wiredRoom } = sources;
  const { roomCanvas, ...viewing } = createRoomView(room, art);
  const { scene } = roomCanvas;
  dressRoom(roomCanvas, { art, player, room, wiredRoom });
  roomCanvas.keepInView(() =>
    preferences.isCameraStill || wiredRoom.cinematic.aim ? NO_PLAYER : (player.details?.id ?? NO_PLAYER),
  );
  const builder = new RoomBuilder({ player, room, inventory, session, scene });
  const requests = createInterfaceRequests(sources);
  const links = createLinks({ ...sources, ...requests });
  const furniturePanel = createFurniturePanel(sources);
  const userOptions = { ...sources, ...requests, scene, followLink: links.follow, furniturePanel };
  const user = new FurnitureUser(userOptions);
  const picker = new RoomPicker(room, scene);
  const selection = new RoomSelection({ ...sources, highlight: picker.highlight, user });
  const clickThrough = createKeptSwitch('click-through');
  const clicks = new RoomClicks({ ...sources, scene, selection, user, isClickThrough: clickThrough.isOn });
  const pointer = new RoomPointer({
    ...sources,
    clicks,
    picker,
    roomCanvas,
    zoom: viewing.zoom,
    builder,
    walkTo: (tile) => session.avatar.walkTo(tile),
    useFurniture: (furniture) => user.use(furniture),
    pointAt: (owner) => selection.pointAt(owner),
  });
  return {
    ...viewing,
    building: createBuildingControls({ ...userOptions, builder, user }),
    clickAvatar: clicks.clickAvatar,
    clickThrough,
    links,
    ...requests,
    furnitureSounds: scene.furnitureSounds,
    contents: createContentsControls({ ...userOptions, user }),
    lighting: lightRoom(scene),
    picking: picker,
    selection,
    builder,
    canvas: roomCanvas,
    attachTo: (container) => {
      pointer.attach();
      roomCanvas.attachTo(container);
    },
  };
};
