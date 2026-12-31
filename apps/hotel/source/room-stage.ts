import type {
  BuildingControls,
  ContentsControls,
  Contributions,
  FigureControls,
  FurnitureDescriber,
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
import { createKeptSwitch } from './create-kept-switch.ts';
import { dressRoom } from './dress-room.ts';
import { FurnitureUser } from './furniture-user.ts';
import { createInterfaceRequests, type InterfaceRequests } from './interface-requests.ts';
import type { HotelSettings } from './hotel-settings.ts';
import { createLinks } from './links/create-links.ts';
import type { FigureDresser } from './load-figure-dresser.ts';
import { RoomBuilder } from './room-builder.ts';
import type { ArtSources, RoomArt } from './room-art.ts';
import { RoomPicker } from './room-picker.ts';
import { RoomPointer } from './room-pointer.ts';
import { RoomSelection } from './room-selection.ts';
import { RoomClicks } from './room-clicks.ts';
import type { RoomCanvas } from './room-canvas.ts';
import { createRoomView } from './room-view.ts';
import type { RoomZoom } from './room-zoom.ts';

const NO_PLAYER = 0;

interface StageSources extends HotelWorld {
  readonly contributions: Contributions;
  readonly figure: FigureControls;
  readonly session: HotelSession;
  readonly art: RoomArt;
  readonly artSources: ArtSources;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadDresser: () => Promise<FigureDresser>;
  readonly settings: HotelSettings;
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
  readonly heldFurniture: RoomBuilder['heldFurniture'];
  readonly carryFromWarehouse: RoomBuilder['carryFromWarehouse'];
  readonly companionMover: RoomBuilder['companionMover'];
  readonly pixelSize: Accessor<number>;
  readonly zoom: RoomZoom;
  readonly canvas: Pick<RoomCanvas, 'element' | 'locateViewpoint' | 'takePicture'>;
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
  const { openPanel } = requests;
  const links = createLinks({ ...sources, ...requests });
  const user = new FurnitureUser({ ...sources, scene, followLink: links.follow });
  const selection = new RoomSelection(room, session.loadPanelCommands);
  const picker = new RoomPicker(room, scene);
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
    building: createBuildingControls({ ...sources, builder, followLink: links.follow, openPanel, scene, user }),
    clickAvatar: clicks.clickAvatar,
    clickThrough,
    links,
    ...requests,
    furnitureSounds: scene.furnitureSounds,
    contents: createContentsControls({ ...sources, scene, user, openPanel }),
    lighting: scene.lamps,
    picking: picker,
    selection,
    heldFurniture: builder.heldFurniture,
    carryFromWarehouse: (furniture, isPlacedOnce) => builder.carryFromWarehouse(furniture, isPlacedOnce),
    companionMover: builder.companionMover,
    canvas: roomCanvas,
    attachTo: (container) => {
      pointer.attach();
      roomCanvas.attachTo(container);
    },
  };
};
