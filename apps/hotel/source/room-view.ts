import type { RoomView } from '@volt/interface';
import type { Point } from '@volt/scene';
import type { Room } from '@volt/world';
import { createSignal } from 'solid-js';
import type { RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';

const isSamePoint = (first: Point, second: Point): boolean => first.x === second.x && first.y === second.y;

export const createRoomView = (
  room: Room,
  art: RoomArt,
): { readonly roomCanvas: RoomCanvas; readonly view: RoomView } => {
  const [cameraShift, setCameraShift] = createSignal<Point>({ x: 0, y: 0 }, { equals: isSamePoint });
  const roomCanvas = new RoomCanvas(room, art, { onCameraMove: setCameraShift });
  return {
    roomCanvas,
    view: {
      cameraShift,
      followAvatar: roomCanvas.followAvatar,
      locatePosition: (position) => roomCanvas.locatePosition(position),
      locateSpeaker: (roomIndex) => roomCanvas.locateSpeaker(roomIndex),
      loadPortrait: art.loadPortrait,
      loadFigureImage: art.loadFigureImage,
    },
  };
};
