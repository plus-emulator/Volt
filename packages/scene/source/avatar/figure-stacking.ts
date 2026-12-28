import type { Posture } from '@volt/world';

export type BodyRegion = 'torso' | 'head' | 'leftArm' | 'rightArm' | 'leftItem' | 'rightItem';

const UPPER_LAYERS = ['wa', 'cc', 'ca', 'pt', 'mc'];
const STANDING_TORSO = ['bds', 'bd', 'sh', 'lg', 'ss', 'ch', 'cp', ...UPPER_LAYERS];

const TORSO_LAYERS: Readonly<Record<Posture, readonly string[]>> = {
  stand: STANDING_TORSO,
  walk: STANDING_TORSO,
  sit: ['bds', 'bd', 'lg', 'ch', 'ss', 'sh', 'cp', ...UPPER_LAYERS],
  lay: ['bds', 'bd', 'ch', 'cp', 'ss', 'lg', 'sh', ...UPPER_LAYERS],
};

const LIMB_LAYERS: Readonly<Record<Exclude<BodyRegion, 'torso'>, readonly string[]>> = {
  head: ['hd', 'fc', 'ey', 'hr', 'hrb', 'fa', 'ea', 'ha', 'he'],
  leftArm: ['lhs', 'lh', 'ls', 'lc', 'ptl', 'mcl'],
  rightArm: ['rhs', 'rh', 'rs', 'rc', 'ptr', 'mcr'],
  leftItem: ['li'],
  rightItem: ['ri'],
};

const RIGHT_ARM_NEAREST: readonly BodyRegion[] = ['leftArm', 'rightItem', 'leftItem', 'torso', 'head', 'rightArm'];
const LEFT_ARM_NEAREST: readonly BodyRegion[] = ['rightArm', 'rightItem', 'leftItem', 'torso', 'head', 'leftArm'];

const REGIONS_BY_DIRECTION: readonly (readonly BodyRegion[])[] = [
  RIGHT_ARM_NEAREST,
  RIGHT_ARM_NEAREST,
  ['leftArm', 'torso', 'head', 'rightItem', 'leftItem', 'rightArm'],
  ['torso', 'head', 'rightItem', 'leftItem', 'rightArm', 'leftArm'],
  ['rightArm', 'torso', 'head', 'rightItem', 'leftItem', 'leftArm'],
  LEFT_ARM_NEAREST,
  LEFT_ARM_NEAREST,
  ['rightArm', 'leftArm', 'rightItem', 'leftItem', 'torso', 'head'],
];

export const stackRegions = (bodyDirection: number): readonly BodyRegion[] => REGIONS_BY_DIRECTION[bodyDirection] ?? [];

export const stackPartTypes = (region: BodyRegion, posture: Posture): readonly string[] =>
  region === 'torso' ? TORSO_LAYERS[posture] : LIMB_LAYERS[region];
