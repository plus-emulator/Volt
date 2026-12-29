import type { Contestant } from '@volt/snowstorm';
import { UNITS_PER_TILE } from '@volt/snowstorm';
import type { ArenaPose, Avatar, Position } from '@volt/world';
import { poseAvatar } from '../pose-avatar.ts';
import { SUBTURN_MILLISECONDS } from './arena-playback.ts';

const BLUE_TEAM = 1;
const BLUE_UNIFORM = 'ch-20000-1';
const RED_UNIFORM = 'ch-20001-1';
const REPLACED_GARMENT = /^c[hc]-/;
const EFFECTS = { ownBlue: 96, ownRed: 95, crosshair: 98, none: 0 };

export interface ContestantLook {
  readonly startedAt: number;
  readonly isOwn: boolean;
  readonly isAimedAt: boolean;
}

export const dressForTeam = (figure: string, team: number): string =>
  [
    ...figure.split('.').filter((garment) => !REPLACED_GARMENT.test(garment)),
    team === BLUE_TEAM ? BLUE_UNIFORM : RED_UNIFORM,
  ].join('.');

const chooseActivity = ({ activity, isRunning, subturnsToNextThrow }: Contestant): ArenaPose['activity'] => {
  if (subturnsToNextThrow > 0) return 'throwing';
  if (activity === 'making' || activity === 'stunned') return activity;
  return isRunning ? 'running' : 'standing';
};

const chooseEffect = ({ team }: Contestant, { isAimedAt, isOwn }: ContestantLook): number => {
  if (isOwn) return team === BLUE_TEAM ? EFFECTS.ownBlue : EFFECTS.ownRed;
  return isAimedAt ? EFFECTS.crosshair : EFFECTS.none;
};

const locateContestant = ({ x, y }: Contestant): Position => ({ x: x / UNITS_PER_TILE, y: y / UNITS_PER_TILE, z: 0 });

const moveContestant = (
  contestant: Contestant,
  startedAt: number,
  known: Avatar | undefined,
): Pick<Avatar, 'position' | 'step'> => {
  const position = locateContestant(contestant);
  const origin = known?.position ?? position;
  const hasMoved = position.x !== origin.x || position.y !== origin.y;
  return hasMoved
    ? { position, step: { origin, startedAt, milliseconds: SUBTURN_MILLISECONDS } }
    : { position, step: undefined };
};

export const portrayContestant = (contestant: Contestant, look: ContestantLook, known: Avatar | undefined): Avatar => {
  const { activity: condition, figure, gender, id, name, playerId, rotation, team } = contestant;
  const activity = chooseActivity(contestant);
  const isSameActivity = known?.arenaPose?.activity === activity;
  return {
    ...(known ?? poseAvatar({ figure: dressForTeam(figure, team), kind: 'player' })),
    ...moveContestant(contestant, look.startedAt, known),
    roomIndex: id,
    accountId: playerId,
    name,
    gender,
    bodyRotation: rotation,
    headRotation: rotation,
    effectNumber: chooseEffect(contestant, look),
    arenaPose: {
      activity,
      startedAt: isSameActivity ? (known.arenaPose?.startedAt ?? 0) : look.startedAt,
      isShielded: condition === 'shielded',
    },
  };
};

const isSamePose = (pose: Avatar['arenaPose'], known: Avatar['arenaPose']): boolean =>
  pose?.activity === known?.activity && pose?.isShielded === known?.isShielded;

export const isSamePortrait = (portrait: Avatar, known: Avatar): boolean =>
  portrait.step === undefined &&
  known.step === undefined &&
  portrait.bodyRotation === known.bodyRotation &&
  portrait.effectNumber === known.effectNumber &&
  isSamePose(portrait.arenaPose, known.arenaPose);
