import type {
  BuildingControls,
  ContentsControls,
  Contributions,
  FigureControls,
  FurnitureDescriber,
  LinkControls,
  PanelName,
  PanelRequest,
  RoomLighting,
  RoomPicking,
  RoomSelection as SelectionControls,
  RoomView,
} from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type {
  Announcements,
  Catalogue,
  FurnitureContents,
  Inventory,
  Navigator,
  Player,
  Preferences,
  Reports,
  Room,
  StaffDesk,
  Wired,
  WiredRoom,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { createBuildingControls } from './building-controls.ts';
import { createContentsControls } from './contents-controls.ts';
import { dressRoom } from './dress-room.ts';
import { FurnitureUser } from './furniture-user.ts';
import { createLinks } from './links/create-links.ts';
import { RoomBuilder } from './room-builder.ts';
import { type ArtSources, RoomArt } from './room-art.ts';
import { RoomPicker } from './room-picker.ts';
import { RoomPointer } from './room-pointer.ts';
import { RoomSelection } from './room-selection.ts';
import { RoomClicks } from './room-clicks.ts';
import type { RoomCanvas } from './room-canvas.ts';
import { createRoomView } from './room-view.ts';
import type { RoomZoom } from './room-zoom.ts';

const NO_PLAYER = 0;

interface StageSources {
  readonly announcements: Announcements;
  readonly catalogue: Catalogue;
  readonly contributions: Contributions;
  readonly figure: FigureControls;
  readonly room: Room;
  readonly player: Player;
  readonly preferences: Preferences;
  readonly contents: FurnitureContents;
  readonly inventory: Inventory;
  readonly navigator: Navigator;
  readonly reports: Reports;
  readonly session: HotelSession;
  readonly staffDesk: StaffDesk;
  readonly artSources: ArtSources;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly wired: Wired;
  readonly wiredRoom: WiredRoom;
}

export interface RoomStage {
  readonly furnitureSounds: RoomScene['furnitureSounds'];
  readonly links: LinkControls;
  readonly openPanel: (name: PanelName, section?: string) => void;
  readonly panelRequest: Accessor<PanelRequest | undefined>;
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
  const { artSources, inventory, player, preferences, room, session, wiredRoom } = sources;
  const [panelRequest, setPanelRequest] = createSignal<PanelRequest>();
  const art = new RoomArt(artSources);
  const { roomCanvas, ...viewing } = createRoomView(room, art);
  const { scene } = roomCanvas;
  dressRoom(roomCanvas, { art, player, room, wiredRoom });
  roomCanvas.keepInView(() =>
    preferences.isCameraStill || wiredRoom.cinematic.aim ? NO_PLAYER : (player.details?.id ?? NO_PLAYER),
  );
  const builder = new RoomBuilder({ player, room, inventory, session, scene });
  const openPanel = (name: PanelName, section?: string): void => {
    setPanelRequest({ name, section });
  };
  const links = createLinks({ ...sources, openPanel });
  const user = new FurnitureUser({ ...sources, scene, followLink: links.follow });
  const selection = new RoomSelection(room);
  const picker = new RoomPicker(room, scene);
  const pointer = new RoomPointer({
    ...sources,
    clicks: new RoomClicks({ ...sources, scene, selection, user }),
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
    building: createBuildingControls({ ...sources, art, builder, followLink: links.follow, openPanel, scene, user }),
    links,
    openPanel,
    panelRequest,
    furnitureSounds: scene.furnitureSounds,
    contents: createContentsControls({ ...sources, scene, user, openPanel }),
    lighting: scene,
    picking: picker,
    selection,
    heldFurniture: builder.heldFurniture,
    carryFromWarehouse: (furniture) => builder.carryFromWarehouse(furniture),
    companionMover: builder.companionMover,
    canvas: roomCanvas,
    attachTo: (container) => {
      pointer.attach();
      roomCanvas.attachTo(container);
    },
  };
};
