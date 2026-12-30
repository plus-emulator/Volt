import type { BodyPose, RegionPose } from './body-pose.ts';
import type { FigurePose, PosedFigure } from './figure-art.ts';
import type { BodyRegion } from './figure-stacking.ts';

const MOST_POSES = 256;
const HASH_PRIME = 16_777_619;
const HASH_START = 2_166_136_261;
const BODY_REGIONS: readonly BodyRegion[] = [
  'torso',
  'head',
  'leftArm',
  'rightArm',
  'leftItem',
  'rightItem',
  'top',
  'bottom',
  'behind',
];

interface KnownPose {
  readonly pose: FigurePose;
  readonly figure: PosedFigure;
}

const mixNumber = (hash: number, value: number): number => Math.imul(hash ^ value, HASH_PRIME);

const mixText = (hash: number, text: string): number => {
  let mixed = mixNumber(hash, text.length);
  for (let index = 0; index < text.length; index += 1) mixed = mixNumber(mixed, text.charCodeAt(index));
  return mixed;
};

const mixRegion = (
  hash: number,
  { artCode, frameNumber, isHidden, partId, shiftX, shiftY, turn }: RegionPose,
): number =>
  mixText(
    mixNumber(mixNumber(mixNumber(mixNumber(mixText(hash, artCode), frameNumber), shiftX), shiftY), turn),
    partId,
  ) ^ (isHidden ? 1 : 0);

const hashPose = ({ body, bodyDirection, headDirection, posture }: FigurePose): number => {
  let hash = mixNumber(mixNumber(mixText(HASH_START, posture), bodyDirection), headDirection);
  for (const region of BODY_REGIONS) hash = mixRegion(hash, body[region]);
  return hash;
};

const isSameMap = (first: ReadonlyMap<string, string>, second: ReadonlyMap<string, string>): boolean =>
  first === second ||
  (first.size === second.size && first.entries().every(([key, value]) => second.get(key) === value));

const isSamePlace = (first: RegionPose, second: RegionPose): boolean =>
  first.shiftX === second.shiftX && first.shiftY === second.shiftY && first.turn === second.turn;

const isSameRegion = (first: RegionPose, second: RegionPose): boolean =>
  first === second ||
  (first.artCode === second.artCode &&
    first.frameNumber === second.frameNumber &&
    first.isHidden === second.isHidden &&
    first.partId === second.partId &&
    isSamePlace(first, second) &&
    isSameMap(first.replacedParts, second.replacedParts));

const isSameBody = (first: BodyPose, second: BodyPose): boolean => {
  for (const region of BODY_REGIONS) if (!isSameRegion(first[region], second[region])) return false;
  return true;
};

const isSamePose = (first: FigurePose, second: FigurePose): boolean =>
  first.posture === second.posture &&
  first.bodyDirection === second.bodyDirection &&
  first.headDirection === second.headDirection &&
  first.effect === second.effect &&
  first.isSilhouette === second.isSilhouette &&
  isSameBody(first.body, second.body);

export class FigurePoseCache {
  readonly #compose: (pose: FigurePose) => PosedFigure;
  readonly #posesByHash = new Map<number, KnownPose[]>();
  #size = 0;

  constructor(compose: (pose: FigurePose) => PosedFigure) {
    this.#compose = compose;
  }

  find(pose: FigurePose): PosedFigure {
    const hash = hashPose(pose);
    const knownPoses = this.#posesByHash.get(hash) ?? [];
    for (const known of knownPoses) if (isSamePose(known.pose, pose)) return known.figure;
    const figure = this.#compose(pose);
    if (this.#size >= MOST_POSES) {
      this.#posesByHash.clear();
      this.#size = 0;
    }
    this.#posesByHash.set(hash, [...(this.#posesByHash.get(hash) ?? []), { pose, figure }]);
    this.#size += 1;
    return figure;
  }
}
