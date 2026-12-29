import type {
  BuildingControls,
  ContentsControls,
  FurnitureDescriber,
  RoomSelection as SelectionControls,
  RoomView,
} from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { FurnitureContents, Inventory, Player, Room } from '@volt/world';
import { createSignal } from 'solid-js';
import { createBuildingControls } from './building-controls.ts';
import { createContentsControls } from './contents-controls.ts';
import { FurnitureBuilder } from './furniture-builder.ts';
import { FurnitureUser } from './furniture-user.ts';
import { type ArtSources, RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';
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
  readonly selection: SelectionControls;
  readonly view: RoomView;
  readonly attachTo: (container: Element) => void;
}

export const createRoomStage = (sources: StageSources): RoomStage => {
  const { artSources, inventory, loadDescriber, room, session } = sources;
  const [cameraShift, setCameraShift] = createSignal(0);
  const art = new RoomArt(artSources);
  const roomCanvas = new RoomCanvas(room, art, setCameraShift);
  const builder = new FurnitureBuilder({ room, inventory, session, scene: roomCanvas.scene });
  const user = new FurnitureUser({ ...sources, scene: roomCanvas.scene });
  const selection = new RoomSelection(room);
  const pointer = new RoomPointer({
    room,
    roomCanvas,
    builder,
    walkTo: (tile) => session.avatar.walkTo(tile),
    useFurniture: (furniture) => user.use(furniture),
    select: (owner) => selection.select(owner),
  });
  return {
    building: createBuildingControls({ inventory, session, builder, user, loadDescriber }),
    contents: createContentsControls(session.contents, roomCanvas.scene),
    selection,
    view: {
      cameraShift,
      locateSpeaker: (roomIndex) => roomCanvas.locateSpeaker(roomIndex),
      loadPortrait: async ({ figure, kind }) => (kind === 'pet' ? undefined : art.loadPortrait(figure)),
      loadFigureImage: async ({ figure, kind }) => (kind === 'pet' ? undefined : art.loadFigureImage(figure)),
    },
    attachTo: (container) => {
      pointer.attach();
      roomCanvas.attachTo(container);
    },
  };
};
