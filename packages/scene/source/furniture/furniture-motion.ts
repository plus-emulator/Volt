import { isMoving, locate } from '@volt/world';
import type { PositionedFurniture } from './compose-furniture.ts';

const FRAME_COUNT = 8;
const FRAME_MILLISECONDS = 1000 / 60;
const LIFT_PER_FRAME = 1 / 16;

export interface Bounce {
  readonly previousRotation: number;
  readonly startedAt: number | undefined;
}

interface MovableFurniture {
  readonly furniture: PositionedFurniture;
  readonly bounce: Bounce | undefined;
}

interface Motion extends MovableFurniture {
  readonly lift: number;
  readonly isResting: boolean;
  readonly nextChangeAt: number;
}

const isSamePlace = ({ position: first }: PositionedFurniture, { position: second }: PositionedFurniture): boolean =>
  first.x === second.x && first.y === second.y && first.z === second.z;

export const planBounce = (
  furniture: PositionedFurniture,
  previous: MovableFurniture | undefined,
  isCarried: boolean,
): Bounce | undefined => {
  if (!previous || furniture.step || isCarried) return undefined;
  const previousRotation = previous.furniture.rotation;
  if (previousRotation === furniture.rotation) return previous.bounce;
  return isSamePlace(furniture, previous.furniture) ? { previousRotation, startedAt: undefined } : undefined;
};

const playBounce = (
  furniture: PositionedFurniture,
  { previousRotation, startedAt: plannedStart }: Bounce,
  now: number,
): Motion | undefined => {
  const startedAt = plannedStart ?? now;
  const frame = Math.round((now - startedAt) / FRAME_MILLISECONDS) + 1;
  if (frame > FRAME_COUNT) return undefined;
  const lift = LIFT_PER_FRAME * Math.min(frame, FRAME_COUNT - frame);
  const { position, rotation } = furniture;
  return {
    bounce: { previousRotation, startedAt },
    furniture: {
      ...furniture,
      rotation: frame <= FRAME_COUNT / 2 ? previousRotation : rotation,
      position: { ...position, z: position.z + lift },
    },
    lift,
    isResting: false,
    nextChangeAt: startedAt + (frame - 0.5) * FRAME_MILLISECONDS,
  };
};

export const findMotion = ({ bounce, furniture }: MovableFurniture, now: number): Motion => {
  const bouncing = bounce && playBounce(furniture, bounce, now);
  return (
    bouncing ?? {
      bounce: undefined,
      furniture: furniture.step ? { ...furniture, position: locate(furniture, now) } : furniture,
      lift: 0,
      isResting: !furniture.step && !bounce,
      nextChangeAt: isMoving(furniture, now) ? now : Number.POSITIVE_INFINITY,
    }
  );
};
