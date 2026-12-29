import type {
  BuildingControls,
  ContentsControls,
  FurnitureDescriber,
  FurniturePainterLoader,
  RoomLighting,
  RoomPicking,
  RoomSelection as SelectionControls,
  RoomView,
} from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { FurnitureContents, Inventory, OwnedCompanion, Player, Room } from '@volt/world';
import { createSignal } from 'solid-js';
import { createBuildingControls } from './building-controls.ts';
import { createContentsControls } from './contents-controls.ts';
import { FurnitureUser } from './furniture-user.ts';
import { RoomBuilder } from './room-builder.ts';
import { type ArtSources, RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';
import { RoomPicker } from './room-picker.ts';
import { RoomPointer } from './room-pointer.ts';
import { RoomSelection } from './room-selection.ts';

interface StageSources {
  readonly room: Room;
  readonly player: Player;
  readonly contents: FurnitureContents;
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly artSources: ArtSources;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
}

export interface RoomStage {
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
  readonly attachTo: (container: Element) => void;
}

export const createRoomStage = (sources: StageSources): RoomStage => {
  const { artSources, inventory, loadDescriber, room, session } = sources;
  const [cameraShift, setCameraShift] = createSignal(0);
  const art = new RoomArt(artSources);
  const roomCanvas = new RoomCanvas(room, art, setCameraShift);
  const builder = new RoomBuilder({ room, inventory, session, scene: roomCanvas.scene });
  const user = new FurnitureUser({ ...sources, scene: roomCanvas.scene });
  const selection = new RoomSelection(room);
  const picker = new RoomPicker(room, roomCanvas.scene);
  const pointer = new RoomPointer({
    room,
    picker,
    roomCanvas,
    builder,
    walkTo: (tile) => session.avatar.walkTo(tile),
    useFurniture: (furniture) => user.use(furniture),
    select: (owner) => selection.select(owner),
  });
  return {
    building: createBuildingControls({ inventory, session, builder, user, loadDescriber }),
    contents: createContentsControls(session.contents, roomCanvas.scene),
    lighting: roomCanvas.scene,
    loadFurniturePainter: async ({ kind, state, typeId }) => {
      const look = await art.loadFurnitureLook(kind, { typeId, state });
      const { createFurniturePainter } = await import('./furniture-painter.ts');
      return look && createFurniturePainter(look);
    },
    picking: picker,
    selection,
    view: {
      cameraShift,
      locateSpeaker: (roomIndex) => roomCanvas.locateSpeaker(roomIndex),
      loadPortrait: art.loadPortrait,
      loadFigureImage: art.loadFigureImage,
    },
    heldFurniture: builder.heldFurniture,
    carryFromWarehouse: (furniture) => builder.carryFromWarehouse(furniture),
    carryCompanion: (companion) => builder.carryCompanion(companion),
    attachTo: (container) => {
      pointer.attach();
      roomCanvas.attachTo(container);
    },
  };
};
