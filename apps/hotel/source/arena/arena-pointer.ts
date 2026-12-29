import type { LobStyle, PointedContestant } from '@volt/interface';
import { followGesture } from '../pointer-gesture.ts';
import type { ArenaStage } from './arena-stage.ts';
import type { Aim, ContestantControl } from './contestant-control.ts';

const FINGER_REACH = 64;

interface PointerOptions {
  readonly control: ContestantControl;
  readonly stage: ArenaStage;
  readonly takeChosenLob: () => LobStyle | undefined;
  readonly onPoint: (pointed: PointedContestant | undefined) => void;
}

const readLob = ({ altKey, shiftKey }: PointerEvent): LobStyle | undefined => {
  if (altKey) return shiftKey ? 'shortLob' : 'longLob';
  return shiftKey ? 'quick' : undefined;
};

export const followArenaPointer = ({ control, onPoint, takeChosenLob, stage }: PointerOptions): void => {
  const { arenaRoom, roomCanvas } = stage;
  const { element } = roomCanvas;

  const aimWith = (event: PointerEvent): Aim => ({
    point: roomCanvas.locatePointer(event),
    reach: event.pointerType === 'mouse' ? 0 : FINGER_REACH,
  });

  const pointAt = (aim: Aim | undefined): void => {
    onPoint(aim && control.findTarget(aim));
    arenaRoom.aimAt(aim && control.findOpponent(aim)?.id);
    roomCanvas.scene.pointAt(aim?.point);
  };

  element.addEventListener('pointerdown', (start) => {
    const startPan = roomCanvas.pan;
    followGesture(element, start, {
      move: ({ clientX, clientY }, isClick) => {
        if (!isClick) roomCanvas.panFrom(startPan, { x: clientX - start.clientX, y: clientY - start.clientY });
      },
      finish: (event, isClick) => {
        if (!isClick) return;
        const aim = aimWith(start);
        control.click(aim, readLob(event) ?? takeChosenLob());
        pointAt(aim);
      },
    });
  });
  element.addEventListener('pointermove', (event) => {
    if (event.buttons === 0) pointAt(aimWith(event));
  });
  element.addEventListener('pointerleave', ({ pointerType }) => {
    if (pointerType === 'mouse') pointAt(undefined);
  });
  element.addEventListener('contextmenu', (event) => event.preventDefault());
};
