import type { TurnStep } from '@volt/interface';
import type { Avatar, Room } from '@volt/world';
import { poseAvatar } from '../room-view/pose-avatar.ts';

const ROTATION_COUNT = 8;
const STAGED_HEAD_ROTATION = 3;
const SEAT_HEIGHT = 0.55;
const BED_HEIGHT = 0.8;
const LAYING_TURN = 2;
const LAYING_STEPS_BACK = 1;
const WAVE = { name: 'wave', signNumber: undefined } as const;

const POSES = [
  { posture: 'stand', postureHeight: 0, danceNumber: 0 },
  { posture: 'walk', postureHeight: 0, danceNumber: 0 },
  { posture: 'stand', postureHeight: 0, danceNumber: 1 },
  { posture: 'sit', postureHeight: SEAT_HEIGHT, danceNumber: 0 },
  { posture: 'lay', postureHeight: BED_HEIGHT, danceNumber: 0 },
  { posture: 'stand', postureHeight: 0, danceNumber: 0, isWaving: true },
] as const;

type Pose = (typeof POSES)[number];

const canPose = ({ posture }: Pose, rotation: number): boolean => {
  if (posture === 'sit') return rotation % 2 === 0;
  return posture !== 'lay' || rotation === 0 || rotation === LAYING_TURN;
};

const turnPosed = ({ posture }: Avatar, rotation: number, step: TurnStep): number => {
  if (posture === 'lay') return LAYING_TURN - rotation;
  return (rotation + (posture === 'sit' ? 2 * step : step) + ROTATION_COUNT) % ROTATION_COUNT;
};

export interface StageSpot {
  readonly room: Room;
  readonly position: Avatar['position'];
  readonly roomIndex: number;
}

const placePose = ({ posture }: Pose, spot: Avatar['position']): Avatar['position'] =>
  posture === 'lay' ? { ...spot, x: spot.x - LAYING_STEPS_BACK, y: spot.y - LAYING_STEPS_BACK } : spot;

export class StagedPlayer {
  readonly #spot: StageSpot;
  #avatar: Avatar | undefined;
  #pose = 0;

  constructor(spot: StageSpot) {
    this.#spot = spot;
  }

  get isShown(): boolean {
    return this.#avatar !== undefined;
  }

  wear(figure: string, effectNumber: number): void {
    const { position, room, roomIndex } = this.#spot;
    const avatar = this.#avatar ?? {
      ...poseAvatar({ kind: 'player', figure }),
      headRotation: STAGED_HEAD_ROTATION,
      position,
      roomIndex,
    };
    this.#avatar = { ...avatar, figure, effectNumber };
    room.addAvatar(this.#avatar);
  }

  leave(): void {
    this.#avatar = undefined;
    this.#pose = 0;
  }

  turn(step: TurnStep): void {
    if (!this.#avatar) return;
    const rotation = turnPosed(this.#avatar, this.#avatar.bodyRotation, step);
    this.#change({ bodyRotation: rotation, headRotation: rotation });
  }

  changePose(): void {
    const rotation = this.#avatar?.bodyRotation ?? 0;
    const next = [...POSES.entries().drop(this.#pose + 1), ...POSES.entries()].find(([, pose]) =>
      canPose(pose, rotation),
    );
    if (!next) return;
    const [poseNumber, pose] = next;
    const { danceNumber, posture, postureHeight } = pose;
    const { position, room, roomIndex } = this.#spot;
    this.#pose = poseNumber;
    this.#change({ danceNumber, posture, postureHeight, position: placePose(pose, position) });
    if ('isWaving' in pose) room.perform({ kind: 'expression', roomIndex, expression: WAVE });
  }

  #change(change: Partial<Avatar>): void {
    if (!this.#avatar) return;
    this.#avatar = { ...this.#avatar, ...change };
    this.#spot.room.changeAvatar(this.#spot.roomIndex, change);
  }
}
