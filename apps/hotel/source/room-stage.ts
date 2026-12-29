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
import type { Announcements, Catalogue, FurnitureContents, Inventory, OwnedCompanion, Player, Room } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { createBuildingControls } from './building-controls.ts';
import { createContentsControls } from './contents-controls.ts';
import { FurnitureUser } from './furniture-user.ts';
import { createLinkFollower } from './link-follower.ts';
import { RoomBuilder } from './room-builder.ts';
import { type ArtSources, RoomArt } from './room-art.ts';
import { RoomPicker } from './room-picker.ts';
import { RoomPointer } from './room-pointer.ts';
import { RoomSelection } from './room-selection.ts';
import type { RoomCanvas } from './room-canvas.ts';
import { createRoomView } from './room-view.ts';

interface StageSources {
  readonly announcements: Announcements;
  readonly catalogue: Catalogue;
  readonly figure: FigureControls;
  readonly room: Room;
  readonly player: Player;
  readonly contents: FurnitureContents;
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly artSources: ArtSources;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
}

export interface RoomStage {
  readonly furnitureSounds: RoomScene['furnitureSounds'];
  readonly openPanel: (name: PanelName) => void;
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly building: BuildingControls;
  readonly contents: ContentsControls;
  readonly lighting: RoomLighting;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly picking: RoomPicking;
  readonly selection: SelectionControls;
  readonly view: RoomView;
  readonly heldFurniture: RoomBuilder['heldFurniture'];
  readonly carryFromWarehouse: RoomBuilder['carryFromWarehouse'];
  readonly carryCompanion: (companion: OwnedCompanion) => void;
  readonly pixelSize: RoomCanvas['pixelSize'];
  readonly locateViewpoint: RoomCanvas['locateViewpoint'];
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
  const { announcements, artSources, inventory, loadDescriber, room, session } = sources;
  const [panelRequest, setPanelRequest] = createSignal<PanelRequest>();
  const art = new RoomArt(artSources);
  const { roomCanvas, view } = createRoomView(room, art);
  const { scene } = roomCanvas;
  const builder = new RoomBuilder({ room, inventory, session, scene });
  const openPanel = (name: PanelName): void => {
    setPanelRequest({ name });
  };
  const followLink = createLinkFollower({
    announcements,
    enterRoom: (roomId) => session.enterRoom(roomId),
    openPanel,
  });
  const user = new FurnitureUser({ ...sources, scene, followLink });
  const selection = new RoomSelection(room);
  const picker = new RoomPicker(room, scene);
  const pointer = new RoomPointer({
    room,
    picker,
    roomCanvas,
    builder,
    walkTo: (tile) => session.avatar.walkTo(tile),
    useFurniture: (furniture) => user.use(furniture),
    pressFurniture: (furniture) => user.press(furniture),
    select: (owner) => selection.select(owner),
  });
  return {
    building: createBuildingControls({ inventory, session, builder, user, loadDescriber }),
    openPanel,
    panelRequest,
    furnitureSounds: scene.furnitureSounds,
    contents: createContentsControls({ ...sources, scene, user, openPanel }),
    lighting: scene,
    loadFurniturePainter: createPainterLoader(art),
    picking: picker,
    selection,
    view,
    heldFurniture: builder.heldFurniture,
    carryFromWarehouse: (furniture) => builder.carryFromWarehouse(furniture),
    carryCompanion: (companion) => builder.carryCompanion(companion),
    pixelSize: roomCanvas.pixelSize,
    locateViewpoint: roomCanvas.locateViewpoint,
    attachTo: (container) => {
      pointer.attach();
      roomCanvas.attachTo(container);
    },
  };
};
