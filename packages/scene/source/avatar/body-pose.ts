import type { BodyRegion } from './figure-stacking.ts';

const LONGEST_LOOP = 4;

export interface RegionPose {
  readonly artCode: string;
  readonly frameNumber: number;
  readonly shiftX: number;
  readonly shiftY: number;
  readonly turn: number;
  readonly isHidden: boolean;
  readonly partId: string;
  readonly replacedParts: ReadonlyMap<string, string>;
}

export type BodyPose = Readonly<Record<BodyRegion, RegionPose>>;

interface BodyAction {
  readonly artCode: string;
  readonly regions: readonly BodyRegion[];
  readonly framesPerStep?: number;
}

const ARMS: readonly BodyRegion[] = ['leftArm', 'rightArm'];
const LEFT_SIDE: readonly BodyRegion[] = ['leftArm', 'leftItem'];
const RIGHT_SIDE: readonly BodyRegion[] = ['rightArm', 'rightItem'];
const HEAD: readonly BodyRegion[] = ['head'];
const TRUNK: readonly BodyRegion[] = ['torso', ...ARMS];
const WHOLE_BODY: readonly BodyRegion[] = [...TRUNK, ...HEAD];

const ACTIONS_BY_STRENGTH = {
  lay: { artCode: 'lay', regions: TRUNK },
  sit: { artCode: 'sit', regions: TRUNK },
  useItem: { artCode: 'drk', regions: RIGHT_SIDE },
  respect: { artCode: 'respect', regions: LEFT_SIDE, framesPerStep: 15 },
  wave: { artCode: 'wav', regions: LEFT_SIDE },
  carryItem: { artCode: 'crr', regions: RIGHT_SIDE },
  sign: { artCode: 'sig', regions: LEFT_SIDE },
  kiss: { artCode: 'blw', regions: [...HEAD, 'rightArm'], framesPerStep: 10 },
  laugh: { artCode: 'lgh', regions: [...HEAD, 'rightArm'] },
  speak: { artCode: 'spk', regions: HEAD },
  smile: { artCode: 'sml', regions: HEAD },
  rage: { artCode: 'agr', regions: HEAD },
  gasp: { artCode: 'srp', regions: HEAD },
  sulk: { artCode: 'sad', regions: HEAD },
  closeEyes: { artCode: 'eyb', regions: HEAD },
  walk: { artCode: 'wlk', regions: WHOLE_BODY },
  stand: { artCode: 'std', regions: [...WHOLE_BODY, 'leftItem', 'rightItem'] },
} as const satisfies Readonly<Record<string, BodyAction>>;

export type ActionName = keyof typeof ACTIONS_BY_STRENGTH;

const ACTIONS: readonly (readonly [string, BodyAction])[] = Object.entries(ACTIONS_BY_STRENGTH);

const YIELDING_TO_EFFECTS = new Set<string>([
  'kiss',
  'laugh',
  'speak',
  'smile',
  'rage',
  'gasp',
  'sulk',
  'closeEyes',
  'walk',
  'stand',
] satisfies ActionName[]);

export const STANDING: RegionPose = {
  artCode: 'std',
  frameNumber: 0,
  shiftX: 0,
  shiftY: 0,
  turn: 0,
  isHidden: false,
  partId: '',
  replacedParts: new Map(),
};

const LYING_HEAD_ART: Readonly<Record<string, string>> = {
  spk: 'lsp',
  sml: 'lsm',
  agr: 'lag',
  srp: 'lsr',
  sad: 'lsa',
  eyb: 'ley',
};

const layHead = (pose: RegionPose): RegionPose => ({
  ...pose,
  artCode: LYING_HEAD_ART[pose.artCode] ?? ACTIONS_BY_STRENGTH.lay.artCode,
  shiftY: 0,
});

export interface ActivePose {
  readonly actions: ReadonlySet<string>;
  readonly frameNumber: number;
  readonly effectRegions: ReadonlyMap<string, RegionPose>;
}

const poseAction = (
  { artCode, framesPerStep = 1 }: BodyAction,
  region: BodyRegion,
  frameNumber: number,
): RegionPose => {
  const step = Math.floor(frameNumber / framesPerStep) % LONGEST_LOOP;
  const hasLaughingHead = region === 'head' && artCode === ACTIONS_BY_STRENGTH.laugh.artCode;
  return { ...STANDING, artCode, frameNumber: step, shiftY: hasLaughingHead ? 1 - (step % 2) : 0 };
};

const poseRegion = (region: BodyRegion, { actions, effectRegions, frameNumber }: ActivePose): RegionPose => {
  const effectPose = effectRegions.size > 0 ? effectRegions.get(region.toLowerCase()) : undefined;
  const strongest = ACTIONS.find(([name, { regions }]) => actions.has(name) && regions.includes(region));
  if (!strongest) return effectPose ?? STANDING;
  const [name, action] = strongest;
  return effectPose && YIELDING_TO_EFFECTS.has(name) ? effectPose : poseAction(action, region, frameNumber);
};

const mapRegions = (poseOf: (region: BodyRegion) => RegionPose): BodyPose => ({
  torso: poseOf('torso'),
  head: poseOf('head'),
  leftArm: poseOf('leftArm'),
  rightArm: poseOf('rightArm'),
  leftItem: poseOf('leftItem'),
  rightItem: poseOf('rightItem'),
  top: poseOf('top'),
  bottom: poseOf('bottom'),
  behind: poseOf('behind'),
});

export const poseActions = (active: ActivePose): BodyPose =>
  mapRegions((region) => {
    const pose = poseRegion(region, active);
    return region === 'head' && active.actions.has('lay') ? layHead(pose) : pose;
  });

export const poseFrame = (regions: ReadonlyMap<string, RegionPose>): BodyPose =>
  mapRegions((region) => regions.get(region.toLowerCase()) ?? STANDING);
