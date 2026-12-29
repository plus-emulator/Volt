export const STEP_MILLISECONDS = 500;

export interface Position {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

interface Step {
  readonly origin: Position;
  readonly startedAt: number;
  readonly milliseconds: number;
}

export interface Movement {
  readonly position: Position;
  readonly step: Step | undefined;
}

const interpolate = (start: number, end: number, progress: number): number => start + (end - start) * progress;

export const isMoving = ({ step }: Movement, now: number): boolean =>
  step !== undefined && now < step.startedAt + step.milliseconds;

export const locate = ({ position, step }: Movement, now: number): Position => {
  if (!step) return position;
  const progress = Math.min(1, Math.max(0, (now - step.startedAt) / step.milliseconds));
  return {
    x: interpolate(step.origin.x, position.x, progress),
    y: interpolate(step.origin.y, position.y, progress),
    z: interpolate(step.origin.z, position.z, progress),
  };
};
