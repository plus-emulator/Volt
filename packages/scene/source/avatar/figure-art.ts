import type { Posture } from '@volt/world';
import type { SpriteImage } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';
import { type AvatarCanvas, cutToCanvas, FALLEN_CANVAS, LYING_CANVAS, UPRIGHT_CANVAS } from './avatar-canvas.ts';
import type { AvatarEffect } from './avatar-effect.ts';
import { type ActionName, type BodyPose, poseActions, poseFrame, type RegionPose } from './body-pose.ts';
import { dressForEffect, EFFECT_BUNDLE, type PartsByType } from './dress-for-effect.ts';
import { drawSilhouette, type FigureRecolorer, recolorFigure } from './effect-colors.ts';
import { findArtFrame } from './figure-frames.ts';
import { countFrames, findFrameAsset } from './frame-assets.ts';
import { type BodyRegion, stackRegions } from './figure-stacking.ts';
import { mergeImages } from './merge-images.ts';
import { RecentPoses } from './recent-poses.ts';
import { BODY_BUNDLE, type FigurePart } from './wardrobe.ts';

const DIRECTION_COUNT = 8;
const WHITE = 0xffffff;
const HALF_CANVAS = 32;
const MIRROR_LINE = 35;
const LAYING_OFFSET = 2;
const UNMIRRORED_SHIFT = 2;
const FACELESS_DIRECTION = 7;
const FACE_TYPES = new Set(['fc', 'ey']);

const SHADOW_PLACEMENT = { offsetX: -17, offsetY: -7, alpha: 50 / 255 };

export interface FigurePose {
  readonly posture: Posture;
  readonly headDirection: number;
  readonly bodyDirection: number;
  readonly body: BodyPose;
  readonly effect: AvatarEffect | undefined;
  readonly isSilhouette: boolean;
}

interface FigureStance extends Pick<FigurePose, 'bodyDirection' | 'headDirection'> {
  readonly actions: ReadonlySet<ActionName>;
}

export interface PosedFigure {
  readonly images: readonly SpriteImage[];
  readonly isAnimated: boolean;
}

export interface FigurePortrait {
  readonly head: SpriteImage;
  readonly shirtTint: number;
}

const faceToward = (direction: number): FigurePose => ({
  posture: 'stand',
  headDirection: direction,
  bodyDirection: direction,
  body: poseFrame(new Map()),
  effect: undefined,
  isSilhouette: false,
});

const PORTRAIT_DIRECTION = 2;
const FULL_FIGURE_DIRECTION = 4;
const GARMENT_DIRECTIONS = [2, 6, 0, 4, 3, 1];

interface PosedPart extends RegionPose {
  readonly part: FigurePart;
  readonly direction: number;
  readonly posture: Posture;
  readonly effect: AvatarEffect | undefined;
  readonly assetName: string;
  readonly canvas: AvatarCanvas;
}

type PartPlacement = Pick<PosedPart, 'artCode' | 'direction' | 'part'>;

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

const isMirrored = ({ artCode, direction, part: { type } }: PartPlacement): boolean =>
  direction in MIRRORED_DIRECTIONS && !NEVER_MIRRORED_TYPES.has(type) && !NEVER_MIRRORED_ART[artCode]?.includes(type);

const placeAsset = (posedPart: PosedPart, { frame, offsetX }: SpriteAsset): number => {
  const isLaying = posedPart.posture === 'lay';
  if (isMirrored(posedPart)) return (isLaying ? -LAYING_OFFSET : MIRROR_LINE) - offsetX - frame.width;
  const isTurnedLeft = posedPart.direction in MIRRORED_DIRECTIONS;
  if (isLaying) return offsetX - LAYING_OFFSET;
  return offsetX - HALF_CANVAS + (isTurnedLeft ? UNMIRRORED_SHIFT : 0);
};

const nameAsset = (posedPart: PartPlacement, artCode: string): string => {
  const { direction, part } = posedPart;
  return isMirrored(posedPart)
    ? `h_${artCode}_${MIRRORED_TYPES[part.type] ?? part.type}_${part.id}_${MIRRORED_DIRECTIONS[direction]}`
    : `h_${artCode}_${part.type}_${part.id}_${direction}`;
};

const FALLEN_ART_CODE = 'swdie';

const findCanvas = ({ body, posture }: FigurePose): AvatarCanvas => {
  if (body.torso.artCode === FALLEN_ART_CODE) return FALLEN_CANVAS;
  return posture === 'lay' ? LYING_CANVAS : UPRIGHT_CANVAS;
};

const findRecolorer = ({ effect, isSilhouette }: FigurePose): FigureRecolorer | undefined =>
  isSilhouette ? drawSilhouette : effect?.recolor;

const describePose = ({ body, bodyDirection, effect, headDirection, isSilhouette, posture }: FigurePose): string => {
  let description = `${posture},${bodyDirection},${headDirection},${effect?.name},${isSilhouette}`;
  for (const { artCode, frameNumber, isHidden, partId, replacedParts, shiftX, shiftY, turn } of Object.values(body)) {
    description += `|${artCode},${frameNumber},${shiftX},${shiftY},${turn},${isHidden},${partId}`;
    for (const replacedPart of replacedParts.values()) description += `,${replacedPart}`;
  }
  return description;
};

export type FigureAssets = ReadonlyMap<string, SpriteAsset>;

export class FigureArt {
  readonly #parts: readonly FigurePart[];
  readonly #partsByType: PartsByType;
  readonly #assetsByBundle: ReadonlyMap<string, FigureAssets>;
  readonly #posedFigures = new RecentPoses<PosedFigure>();
  readonly #mergedFigures = new RecentPoses<PosedFigure>();

  constructor(parts: readonly FigurePart[], assetsByBundle: ReadonlyMap<string, FigureAssets>) {
    this.#parts = parts;
    this.#partsByType = Map.groupBy(parts, ({ type }) => type);
    this.#assetsByBundle = assetsByBundle;
  }

  get shadow(): SpriteImage | undefined {
    const asset = this.#assetsByBundle.get(BODY_BUNDLE)?.get('h_std_sd_1_0_0');
    return asset && { ...asset, ...SHADOW_PLACEMENT, tint: 0xffffff, blend: 'normal' };
  }

  pose(pose: FigurePose, frameNumber?: number): PosedFigure {
    const description = describePose(pose);
    const recolor = findRecolorer(pose);
    const figures = recolor ? this.#mergedFigures : this.#posedFigures;
    const usedAt = recolor ? undefined : frameNumber;
    return figures.find(description, usedAt) ?? figures.keep(description, this.#compose(pose, recolor), usedAt);
  }

  portray(direction = PORTRAIT_DIRECTION): FigurePortrait | undefined {
    const images = this.#poseParts(faceToward(direction), ['head']).flatMap((posedPart) => this.#findImage(posedPart));
    const shirt = this.#parts.find(({ type }) => type === 'ch');
    return images.length > 0 ? { head: mergeImages(images), shirtTint: shirt?.tint ?? WHITE } : undefined;
  }

  drawFullFigure(direction = FULL_FIGURE_DIRECTION): SpriteImage | undefined {
    return this.#merge(faceToward(direction));
  }

  drawPosed({ actions, bodyDirection, headDirection }: FigureStance): SpriteImage | undefined {
    const body = poseActions({ actions, frameNumber: 0, effectRegions: new Map() });
    return this.#merge({ ...faceToward(bodyDirection), headDirection, body });
  }

  drawGarment(): SpriteImage | undefined {
    for (const direction of GARMENT_DIRECTIONS) {
      const image = this.drawFullFigure(direction);
      if (image) return image;
    }
    return undefined;
  }

  #merge(pose: FigurePose): SpriteImage | undefined {
    const { images } = this.pose(pose);
    return images.length > 0 ? mergeImages(images) : undefined;
  }

  #compose(pose: FigurePose, recolor: FigureRecolorer | undefined): PosedFigure {
    const posedParts = this.#poseParts(pose, stackRegions(pose.bodyDirection));
    return {
      images: recolorFigure(
        posedParts.flatMap((posedPart) => this.#findImage(posedPart)),
        recolor,
      ),
      isAnimated: posedParts.some((posedPart) => this.#countFrames(posedPart) > 1),
    };
  }

  #poseParts(pose: FigurePose, regions: readonly BodyRegion[]): readonly PosedPart[] {
    const { body, bodyDirection, effect, headDirection, posture } = pose;
    const canvas = findCanvas(pose);
    return regions.flatMap((region) => {
      const regionPose = body[region];
      if (regionPose.isHidden) return [];
      const facing = region === 'head' ? headDirection : bodyDirection;
      const direction = (facing + regionPose.turn + DIRECTION_COUNT) % DIRECTION_COUNT;
      return dressForEffect(this.#partsByType, { region, posture, pose: regionPose, effect }).map((part) => {
        const { artCode, frameNumber } = findArtFrame(regionPose.artCode, part.type, regionPose.frameNumber);
        const assetName = nameAsset({ artCode, direction, part }, artCode);
        return { ...regionPose, artCode, frameNumber, part, posture, direction, effect, assetName, canvas };
      });
    });
  }

  #findImage(posedPart: PosedPart): readonly SpriteImage[] {
    const { assetName, canvas, direction, part, posture, shiftX, shiftY } = posedPart;
    if (direction === FACELESS_DIRECTION && FACE_TYPES.has(part.type)) return [];
    const assets = this.#findAssets(posedPart);
    const asset =
      findFrameAsset(assets, assetName, posedPart) ??
      findFrameAsset(assets, nameAsset(posedPart, posture === 'lay' ? 'lay' : 'std'), posedPart);
    if (!asset) return [];
    const image: SpriteImage = {
      frame: asset.frame,
      offsetX: placeAsset(posedPart, asset) + shiftX,
      offsetY: asset.offsetY + shiftY,
      isFlipped: isMirrored(posedPart) !== asset.isFlipped,
      tint: part.tint,
      alpha: part.alpha,
      blend: 'normal',
    };
    return cutToCanvas(image, canvas);
  }

  #countFrames(posedPart: PosedPart): number {
    const assets = this.#findAssets(posedPart);
    return assets ? countFrames(assets, posedPart.assetName) : 1;
  }

  #findAssets({ effect, part }: PosedPart): FigureAssets | undefined {
    return part.bundleName === EFFECT_BUNDLE ? effect?.assets : this.#assetsByBundle.get(part.bundleName);
  }
}
