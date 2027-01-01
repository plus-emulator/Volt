import type { RoomView } from '@volt/interface';
import { type Point, projectPosition, unprojectPoint } from '@volt/scene';
import type { Room } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';
import { RoomZoom } from './room-zoom.ts';

const isSamePoint = (first: Point, second: Point): boolean => first.x === second.x && first.y === second.y;

interface RoomViewParts {
  readonly roomCanvas: RoomCanvas;
  readonly view: RoomView;
  readonly zoom: RoomZoom;
  readonly pixelSize: Accessor<number>;
}

export const createRoomView = (room: Room, art: RoomArt): RoomViewParts => {
  const [roomShift, setRoomShift] = createSignal<Point>({ x: 0, y: 0 }, { equals: isSamePoint });
  const [pixelSize, setPixelSize] = createSignal(1);
  const roomCanvas = new RoomCanvas(room, art, {
    onShift: (shift) => {
      setRoomShift(shift);
      setPixelSize(roomCanvas.pixelSize());
    },
  });
  const zoom = new RoomZoom(room, roomCanvas);
  return {
    roomCanvas,
    pixelSize,
    zoom,
    view: {
      zoom,
      roomShift,
      roomScale: pixelSize,
      followAvatar: roomCanvas.followers.followAvatar,
      followFigure: roomCanvas.followers.followFigure,
      followHolder: roomCanvas.followers.followHolder,
      followHolderFrame: roomCanvas.followers.followHolderFrame,
      followHolderTile: roomCanvas.followers.followHolderTile,
      locatePosition: (position) => {
        const { x, y } = projectPosition(position);
        return { x: x * pixelSize(), y: y * pixelSize() };
      },
      findTile: ({ x, y }) => unprojectPoint({ x: x / pixelSize(), y: y / pixelSize() }, 0),
      locateSpeaker: (roomIndex) => roomCanvas.locateSpeaker(roomIndex),
    },
  };
};
