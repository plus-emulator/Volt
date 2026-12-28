const STEP_MILLISECONDS = 500;

export interface Position {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

interface Step {
  readonly destination: Position;
  readonly startedAt: number;
}

export type Posture = 'stand' | 'walk' | 'sit' | 'lay';

export interface AvatarPlacement {
  readonly position: Position;
  readonly step: Step | undefined;
  readonly posture: Posture;
  readonly postureHeight: number;
  readonly headRotation: number;
  readonly bodyRotation: number;
}

export interface Avatar extends AvatarPlacement {
  readonly kind: 'player' | 'pet' | 'bot';
  readonly roomIndex: number;
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly danceNumber: number;
  readonly carriedItemId: number;
  readonly isAsleep: boolean;
  readonly isTyping: boolean;
}

export interface Expression {
  readonly name: 'wave' | 'kiss' | 'laugh' | 'respect' | 'sign';
  readonly signNumber: number | undefined;
}

const interpolate = (start: number, end: number, progress: number): number => start + (end - start) * progress;

export const isStepFinished = ({ startedAt }: Step, now: number): boolean => now >= startedAt + STEP_MILLISECONDS;

export const locateAvatar = ({ position, step }: AvatarPlacement, now: number): Position => {
  if (!step) return position;
  const progress = Math.min(1, Math.max(0, (now - step.startedAt) / STEP_MILLISECONDS));
  return {
    x: interpolate(position.x, step.destination.x, progress),
    y: interpolate(position.y, step.destination.y, progress),
    z: interpolate(position.z, step.destination.z, progress),
  };
};
