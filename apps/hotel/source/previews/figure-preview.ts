import type { FigurePreview } from '@volt/interface';
import { Room } from '@volt/world';
import { findStagePosition } from './find-stage-position.ts';
import { poseAvatar } from '../room-view/pose-avatar.ts';
import type { RoomArt } from '../room-view/room-art.ts';
import { RoomCanvas } from '../room-view/room-canvas.ts';

const SHOWN_INDEX = 1;
const FOOT_HEIGHT = 27;

export const openFigurePreview = (stage: HTMLElement, zoom: number, art: RoomArt): FigurePreview => {
  const room = new Room();
  const roomCanvas = new RoomCanvas(room, art, { isSeeThrough: true, zoom });
  roomCanvas.attachTo(stage);
  const findPosition = () =>
    findStagePosition(roomCanvas, { x: stage.clientWidth / 2, y: stage.clientHeight - FOOT_HEIGHT });
  const placer = new ResizeObserver(() => room.changeAvatar(SHOWN_INDEX, { position: findPosition() }));
  placer.observe(stage);
  return {
    show: ({ direction, effectNumber, figure }) => {
      room.addAvatar({
        ...poseAvatar({ kind: 'player', figure }),
        roomIndex: SHOWN_INDEX,
        position: findPosition(),
        bodyRotation: direction,
        headRotation: direction,
        effectNumber,
      });
      room.perform({ kind: 'gesture', roomIndex: SHOWN_INDEX, gesture: 'smile' });
    },
    close: () => {
      placer.disconnect();
      roomCanvas.close();
    },
  };
};
