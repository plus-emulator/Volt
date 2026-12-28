import type { Posture } from '@volt/world';
import type { SpriteImage } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';
import { type BodyRegion, stackPartTypes, stackRegions } from './figure-stacking.ts';
import type { FigurePart } from './wardrobe.ts';

const WALK_FRAMES = 4;
const HALF_CANVAS = 32;
const MIRROR_LINE = 35;
const LAYING_OFFSET = 2;
const UNMIRRORED_SHIFT = 2;
const FACELESS_DIRECTION = 7;

const SHADOW_PLACEMENT = { offsetX: -17, offsetY: -7, alpha: 50 / 255 };

export interface FigurePose {
  readonly posture: Posture;
  readonly headDirection: number;
  readonly bodyDirection: number;
  readonly artCodes: Readonly<Record<BodyRegion, string>>;
}

export interface PosedFigure {
  readonly images: readonly SpriteImage[];
  readonly isAnimated: boolean;
}

interface PosedPart {
  readonly part: FigurePart;
  readonly artCode: string;
  readonly direction: number;
  readonly posture: Posture;
}

const MIRRORED_DIRECTIONS: Readonly<Record<number, number>> = { 4: 2, 5: 1, 6: 0 };
const MIRRORED_TYPES: Readonly<Record<string, string>> = {
  lh: 'rh',
  lhs: 'rhs',
  ls: 'rs',
  lc: 'rc',
  mcl: 'mcr',
  ptl: 'ptr',
  rh: 'lh',
  rhs: 'lhs',
  rs: 'ls',
  rc: 'lc',
  mcr: 'mcl',
  ptr: 'ptl',
};
const NEVER_MIRRORED_TYPES = new Set(['ri', 'li', 'cp']);
const NEVER_MIRRORED_ART: Readonly<Record<string, readonly string[]>> = {
  wav: ['lh', 'ls', 'lc'],
  drk: ['rh', 'rs', 'rc'],
  blw: ['rh'],
  sig: ['lh'],
  respect: ['lh'],
};

const isMirrored = ({ artCode, direction, part: { type } }: PosedPart): boolean =>
  direction in MIRRORED_DIRECTIONS && !NEVER_MIRRORED_TYPES.has(type) && !NEVER_MIRRORED_ART[artCode]?.includes(type);

const placeAsset = (posedPart: PosedPart, { frame, offsetX }: SpriteAsset): number => {
  const isLaying = posedPart.posture === 'lay';
  if (isMirrored(posedPart)) return (isLaying ? -LAYING_OFFSET : MIRROR_LINE) - offsetX - frame.width;
  const isTurnedLeft = posedPart.direction in MIRRORED_DIRECTIONS;
  if (isLaying) return offsetX - LAYING_OFFSET;
  return offsetX - HALF_CANVAS + (isTurnedLeft ? UNMIRRORED_SHIFT : 0);
};

export class FigureArt {
  readonly #parts: readonly FigurePart[];
  readonly #assets: ReadonlyMap<string, SpriteAsset>;
  readonly #posedFigures = new Map<string, PosedFigure>();

  constructor(parts: readonly FigurePart[], assets: ReadonlyMap<string, SpriteAsset>) {
    this.#parts = parts;
    this.#assets = assets;
  }

  get shadow(): SpriteImage | undefined {
    const asset = this.#assets.get('h_std_sd_1_0_0');
    return asset && { ...asset, ...SHADOW_PLACEMENT, tint: 0xffffff, blend: 'normal' };
  }

  pose(pose: FigurePose, frameNumber: number): PosedFigure {
    const { artCodes, bodyDirection, headDirection, posture } = pose;
    const { head, leftArm, rightArm } = artCodes;
    const key = `${posture}${bodyDirection}${headDirection}${head}${leftArm}${rightArm}${frameNumber}`;
    const knownFigure = this.#posedFigures.get(key);
    if (knownFigure) return knownFigure;
    const figure = this.#compose(pose, frameNumber);
    this.#posedFigures.set(key, figure);
    return figure;
  }

  #compose({ artCodes, bodyDirection, headDirection, posture }: FigurePose, frameNumber: number): PosedFigure {
    const posedParts = stackRegions(bodyDirection).flatMap((region) =>
      stackPartTypes(region, posture)
        .flatMap((type) => this.#parts.filter((part) => part.type === type))
        .map((part) => ({
          part,
          posture,
          artCode: artCodes[region],
          direction: region === 'head' ? headDirection : bodyDirection,
        })),
    );
    return {
      images: posedParts.flatMap((posedPart) => this.#findImage(posedPart, frameNumber)),
      isAnimated: posedParts.some((posedPart) => this.#countFrames(posedPart) > 1),
    };
  }

  #findImage(posedPart: PosedPart, frameNumber: number): readonly SpriteImage[] {
    const { direction, part, posture } = posedPart;
    if (direction === FACELESS_DIRECTION && (part.type === 'fc' || part.type === 'ey')) return [];
    const partFrame = frameNumber % this.#countFrames(posedPart);
    const fallbackCode = posture === 'lay' ? 'lay' : 'std';
    const asset =
      this.#findAsset(posedPart, posedPart.artCode, partFrame) ?? this.#findAsset(posedPart, fallbackCode, partFrame);
    if (!asset) return [];
    return [
      {
        frame: asset.frame,
        offsetX: placeAsset(posedPart, asset),
        offsetY: asset.offsetY,
        isFlipped: isMirrored(posedPart) !== asset.isFlipped,
        tint: part.tint,
        alpha: 1,
        blend: 'normal',
      },
    ];
  }

  #findAsset(posedPart: PosedPart, artCode: string, partFrame: number): SpriteAsset | undefined {
    const name = this.#nameAsset(posedPart, artCode);
    return this.#assets.get(`${name}_${partFrame}`) ?? this.#assets.get(`${name}_0`);
  }

  #countFrames(posedPart: PosedPart): number {
    if (posedPart.artCode === 'wlk') return WALK_FRAMES;
    const name = this.#nameAsset(posedPart, posedPart.artCode);
    let frameCount = 1;
    while (this.#assets.has(`${name}_${frameCount}`)) frameCount += 1;
    return frameCount;
  }

  #nameAsset(posedPart: PosedPart, artCode: string): string {
    const { direction, part } = posedPart;
    return isMirrored(posedPart)
      ? `h_${artCode}_${MIRRORED_TYPES[part.type] ?? part.type}_${part.id}_${MIRRORED_DIRECTIONS[direction]}`
      : `h_${artCode}_${part.type}_${part.id}_${direction}`;
  }
}
