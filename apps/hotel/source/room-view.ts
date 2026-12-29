import type { RoomView } from '@volt/interface';
import { type Point, projectPosition } from '@volt/scene';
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
  const [cameraShift, setCameraShift] = createSignal<Point>({ x: 0, y: 0 }, { equals: isSamePoint });
  const [pixelSize, setPixelSize] = createSignal(1);
  const roomCanvas = new RoomCanvas(room, art, {
    onCameraMove: (shift) => {
      setCameraShift(shift);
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
      cameraShift,
      followAvatar: roomCanvas.followers.followAvatar,
      followHolder: roomCanvas.followers.followHolder,
      locatePosition: (position) => {
        const { x, y } = projectPosition(position);
        return { x: x * pixelSize(), y: y * pixelSize() };
      },
      locateSpeaker: (roomIndex) => roomCanvas.locateSpeaker(roomIndex),
      loadPortrait: art.loadPortrait,
      loadFigureImage: art.loadFigureImage,
    },
  };
};
