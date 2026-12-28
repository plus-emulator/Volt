import type { BuildingControls, FurnitureDescriber, RoomView } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Inventory, Room } from '@volt/world';
import { createSignal } from 'solid-js';
import { createBuildingControls } from './building-controls.ts';
import { FurnitureBuilder } from './furniture-builder.ts';
import { FurnitureSelection } from './furniture-selection.ts';
import { type ArtSources, RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';
import { RoomPointer } from './room-pointer.ts';

interface StageSources {
  readonly room: Room;
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly artSources: ArtSources;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
}

interface RoomStage {
  readonly building: BuildingControls;
  readonly view: RoomView;
  readonly attachTo: (container: Element) => void;
}

export const createRoomStage = (sources: StageSources): RoomStage => {
  const { artSources, inventory, loadDescriber, room, session } = sources;
  const [cameraShift, setCameraShift] = createSignal(0);
  const art = new RoomArt(artSources);
  const roomCanvas = new RoomCanvas(room, art, setCameraShift);
  const builder = new FurnitureBuilder({ room, inventory, session, scene: roomCanvas.scene });
  const selection = new FurnitureSelection(room);
  const pointer = new RoomPointer({
    room,
    roomCanvas,
    builder,
    walkTo: (tile) => session.avatar.walkTo(tile),
    useFurniture: (furniture) => session.furniture.use(furniture),
    selectFurniture: (furniture) => selection.select(furniture),
  });
  return {
    building: createBuildingControls({ inventory, session, builder, selection, loadDescriber }),
    view: {
      cameraShift,
      locateSpeaker: (roomIndex) => roomCanvas.locateSpeaker(roomIndex),
      loadPortrait: async ({ figure, kind }) => (kind === 'pet' ? undefined : art.loadPortrait(figure)),
    },
    attachTo: (container) => {
      pointer.attach();
      roomCanvas.attachTo(container);
    },
  };
};
