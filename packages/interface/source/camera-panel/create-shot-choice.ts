import type { Camera, ShotRoll } from '@volt/world';
import { createMemo, createSignal, onCleanup } from 'solid-js';
import { followSource } from '../follow-source.ts';

export type AimNotice = 'full' | 'refused';

const findFreePosition = (shots: ShotRoll): number => shots.indexOf(undefined);

let hasWarned = false;

export const createShotChoice = (camera: Camera, discardShot: (shotId: string) => void) => {
  const shots = followSource(camera, (source) => source.shots);
  const [position, setPosition] = createSignal(Math.max(0, findFreePosition(camera.shots)));
  const [isViewing, setIsViewing] = createSignal(false);
  const [notice, setNotice] = createSignal<AimNotice>();
  const moveOn = (): void => {
    const free = findFreePosition(camera.shots);
    if (free >= 0) setPosition(free);
    else if (!hasWarned) {
      hasWarned = true;
      setNotice('full');
    }
  };
  const hasRoll = createMemo<boolean>((had) => had || shots().some(Boolean));
  const viewed = () => (isViewing() ? shots()[position()] : undefined);
  onCleanup(
    camera.subscribe(({ kind }) => {
      if (kind === 'shotTaken') moveOn();
      if (kind === 'refused') setNotice('refused');
    }),
  );
  return {
    shots,
    hasRoll,
    position,
    notice,
    viewed,
    choose: (chosen: number): void => {
      setPosition(chosen);
      setIsViewing(camera.shots[chosen] !== undefined);
    },
    discard: (): void => {
      const shot = viewed();
      setIsViewing(false);
      if (shot) discardShot(shot.id);
    },
    stopViewing: () => void setIsViewing(false),
    forgetNotice: () => setNotice(undefined),
  };
};

export type ShotChoice = ReturnType<typeof createShotChoice>;
