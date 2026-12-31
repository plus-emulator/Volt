export interface Motion {
  readonly gain: number;
  readonly brake: number;
  readonly fastest: number;
  readonly furthest?: number;
}

export interface MovingAmount {
  readonly value: number;
  readonly speed: number;
}

const STEP_MILLISECONDS = 8;
const NEAREST = 1e-4;

const findPush = ({ brake, fastest, gain }: Motion, speed: number, distance: number): number => {
  if (speed < 0) return gain;
  if (speed ** 2 / (2 * brake) >= distance) return -brake;
  return speed >= fastest ? 0 : gain;
};

const takeStep = (moving: MovingAmount, target: number, motion: Motion): MovingAmount => {
  const direction = Math.sign(target - moving.value);
  const distance = Math.abs(target - moving.value);
  const speed = moving.speed * direction;
  const push = findPush(motion, speed, distance);
  const moved = speed * STEP_MILLISECONDS + (push * STEP_MILLISECONDS ** 2) / 2;
  if (distance - moved <= NEAREST) return { value: target, speed: 0 };
  const nextSpeed = Math.min(motion.fastest, speed + push * STEP_MILLISECONDS);
  return { value: moving.value + moved * direction, speed: nextSpeed * direction };
};

export const approachTarget = (
  moving: MovingAmount,
  target: number,
  { furthest = Infinity }: Motion,
): MovingAmount => ({
  value: Math.max(target - furthest, Math.min(target + furthest, moving.value)),
  speed: moving.speed,
});

const LONGEST_FRAME = 1000;

export const moveAmount = (
  moving: MovingAmount,
  { milliseconds, target }: { readonly milliseconds: number; readonly target: number },
  motion: Motion,
): MovingAmount => {
  let next = moving;
  const steps = Math.min(LONGEST_FRAME, milliseconds) / STEP_MILLISECONDS;
  for (let step = 0; step < steps && next.value !== target; step += 1) next = takeStep(next, target, motion);
  return next;
};
