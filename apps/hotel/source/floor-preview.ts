import type { FloorPreview } from '@volt/interface';
import { Room } from '@volt/world';
import { type ArtSources, RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';

const ROOM_FOR_WALLS = { x: 0, y: 48 };

interface PreviewSources {
  readonly artSources: ArtSources;
  readonly room: Room;
}

export const openFloorPreview = (container: Element, { artSources, room }: PreviewSources): FloorPreview => {
  const previewRoom = new Room();
  const roomCanvas = new RoomCanvas(previewRoom, new RoomArt(artSources), () => undefined);
  const { element } = roomCanvas;
  element.addEventListener('pointerdown', ({ pointerId }) => element.setPointerCapture(pointerId));
  element.addEventListener('pointermove', ({ buttons, movementX, movementY }) => {
    const shrinkage = element.offsetWidth / element.getBoundingClientRect().width;
    if (buttons === 1) roomCanvas.panFrom(roomCanvas.pan, { x: movementX * shrinkage, y: movementY * shrinkage });
  });
  roomCanvas.attachTo(container);
  roomCanvas.panFrom(roomCanvas.pan, ROOM_FOR_WALLS);
  return {
    show: ({ entryTile, floorThickness, plan, wallThickness }) => {
      previewRoom.markEntryTile(entryTile);
      previewRoom.decorate({ ...room.appearance, floorThickness, wallThickness });
      previewRoom.buildFloor(plan, room.wallStepsPerTile);
    },
    close: () => roomCanvas.close(),
  };
};
