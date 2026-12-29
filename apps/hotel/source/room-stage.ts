import type {
  BuildingControls,
  ContentsControls,
  FigureControls,
  FurnitureDescriber,
  FurniturePainterLoader,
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
  OwnedCompanion,
  Player,
  Preferences,
  Room,
  WiredRoom,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { createBuildingControls } from './building-controls.ts';
import { createContentsControls } from './contents-controls.ts';
import { dressRoom } from './dress-room.ts';
import { FurnitureUser } from './furniture-user.ts';
import { createLinkFollower } from './link-follower.ts';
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
  readonly figure: FigureControls;
  readonly room: Room;
  readonly player: Player;
  readonly preferences: Preferences;
  readonly contents: FurnitureContents;
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly artSources: ArtSources;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly wiredRoom: WiredRoom;
}

export interface RoomStage {
  readonly furnitureSounds: RoomScene['furnitureSounds'];
  readonly followLink: (link: string) => void;
  readonly openPanel: (name: PanelName) => void;
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly building: BuildingControls;
  readonly contents: ContentsControls;
  readonly lighting: RoomLighting;
  readonly picking: RoomPicking;
  readonly selection: SelectionControls;
  readonly view: RoomView;
  readonly heldFurniture: RoomBuilder['heldFurniture'];
  readonly carryFromWarehouse: RoomBuilder['carryFromWarehouse'];
  readonly carryCompanion: (companion: OwnedCompanion) => void;
  readonly pixelSize: Accessor<number>;
  readonly zoom: RoomZoom;
  readonly canvas: Pick<RoomCanvas, 'element' | 'locateViewpoint' | 'takePicture'>;
  readonly attachTo: (container: Element) => void;
}

const createPainterLoader =
  (art: RoomArt): FurniturePainterLoader =>
  async ({ kind, state, typeId, wrapping = 0 }) => {
    const look = await art.loadFurnitureLook(kind, { typeId, state });
    const { createFurniturePainter } = await import('./furniture-painter.ts');
    return look && createFurniturePainter(look, wrapping);
  };

export const createRoomStage = (sources: StageSources): RoomStage => {
  const { artSources, inventory, player, preferences, room, session, wiredRoom } = sources;
  const [panelRequest, setPanelRequest] = createSignal<PanelRequest>();
  const art = new RoomArt(artSources);
  const { roomCanvas, ...viewing } = createRoomView(room, art);
  const { scene } = roomCanvas;
  dressRoom(roomCanvas, wiredRoom);
  roomCanvas.keepInView(() =>
    preferences.isCameraStill || wiredRoom.cinematic.aim ? NO_PLAYER : (player.details?.id ?? NO_PLAYER),
  );
  const builder = new RoomBuilder({ room, inventory, session, scene });
  const openPanel = (name: PanelName): void => {
    setPanelRequest({ name });
  };
  const followLink = createLinkFollower({ ...sources, openPanel });
  const user = new FurnitureUser({ ...sources, scene, followLink });
  const selection = new RoomSelection(room);
  const picker = new RoomPicker(room, scene);
  const pointer = new RoomPointer({
    room,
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
    building: createBuildingControls({ ...sources, builder, user, loadFurniturePainter: createPainterLoader(art) }),
    followLink,
    openPanel,
    panelRequest,
    furnitureSounds: scene.furnitureSounds,
    contents: createContentsControls({ ...sources, scene, user, openPanel }),
    lighting: scene,
    picking: picker,
    selection,
    heldFurniture: builder.heldFurniture,
    carryFromWarehouse: (furniture) => builder.carryFromWarehouse(furniture),
    carryCompanion: (companion) => builder.carryCompanion(companion),
    canvas: roomCanvas,
    attachTo: (container) => {
      pointer.attach();
      roomCanvas.attachTo(container);
    },
  };
};
