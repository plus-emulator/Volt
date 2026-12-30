import type { Avatar } from '@volt/world';
import { findAnimationFrame, findNextChange, type LayerAnimation } from '../furniture/furniture-animation.ts';
import {
  chooseDirection,
  findRoomVisualization,
  type FurnitureArt,
  LAYER_LETTERS,
  readFurnitureArt,
} from '../furniture/furniture-art.ts';
import { readNumber, readObject, readObjects, readText } from '../json-object.ts';
import type { Frame, SpriteImage } from '../sprite.ts';
import type { ArtBundle, SpriteAsset } from '../sprite-asset.ts';
import { mergeImages } from './merge-images.ts';
import { chooseCustomPart, type PetFigure, readPetFigure } from './pet-figure.ts';
import { type ColorPalette, readColorPalettes, recolorPalette } from './recolor-palette.ts';

const HEAD_TAGS = new Set(['head', 'hair']);
const SADDLE_TAG = 'saddle';
const RIDER_LAYER = 10;
const STILL_POSTURE = 'std';
const DEAD_POSTURE = 'ded';
const PORTRAIT_ROTATION = 2;
const SHADOW = { tint: 0xffffff, alpha: 48 / 255, blend: 'normal' } as const;

export interface PetPose {
  readonly figure: PetFigure;
  readonly pet: Pick<Avatar, 'bodyRotation' | 'headRotation' | 'isRidden' | 'petPosture'>;
  readonly gesture: string | undefined;
  readonly postureFrame: number;
  readonly gestureFrame: number;
}

type AnimationNumbers = ReadonlyMap<string, number>;

interface PetArtOptions {
  readonly art: FurnitureArt;
  readonly postures: AnimationNumbers;
  readonly gestures: AnimationNumbers;
  readonly palettes: ReadonlyMap<number, ColorPalette>;
}

export interface PosedPet {
  readonly behindRider: readonly SpriteImage[];
  readonly beforeRider: readonly SpriteImage[];
}

interface PosedLayer {
  readonly image: SpriteImage;
  readonly depth: number;
  readonly isHead: boolean;
}

const readAnimationNumbers = (entries: unknown): AnimationNumbers =>
  new Map(readObjects(entries).map(({ animationId, id }) => [readText(id, ''), readNumber(animationId, 0)]));

const hasFrames = (animation: LayerAnimation | undefined): animation is LayerAnimation =>
  animation !== undefined && animation.frames.length > 0;

const mergeLayers = (layers: readonly PosedLayer[]): SpriteImage | undefined =>
  layers.length > 0 ? mergeImages(layers.map(({ image }) => image)) : undefined;

export class PetArt {
  readonly #options: PetArtOptions;
  readonly #palettes = new Map<number, Uint32Array>();
  readonly #frames = new Map<string, Frame>();

  constructor(options: PetArtOptions) {
    this.#options = options;
  }

  findShadow({ bodyRotation }: Avatar): SpriteImage | undefined {
    const { art } = this.#options;
    const asset = art.assets.get(`${art.name}_64_sd_${chooseDirection(art, bodyRotation)}_0`);
    return asset && { ...asset, ...SHADOW };
  }

  portray(figure: string, direction?: number): SpriteImage | undefined {
    const layers = this.#poseStill(figure, direction);
    const headLayers = layers.filter(({ isHead }) => isHead);
    return mergeLayers(headLayers.length > 0 ? headLayers : layers);
  }

  drawFullFigure(figure: string, direction?: number): SpriteImage | undefined {
    return mergeLayers(this.#poseStill(figure, direction));
  }

  pose(pose: PetPose): PosedPet {
    const layers = this.#poseLayers(pose);
    const isBeforeRider = ({ depth }: PosedLayer): boolean => pose.pet.isRidden && depth > RIDER_LAYER;
    return {
      behindRider: layers.filter((layer) => !isBeforeRider(layer)).map(({ image }) => image),
      beforeRider: layers.filter(isBeforeRider).map(({ image }) => image),
    };
  }

  countFramesToChange(pose: PetPose): number {
    const { animations } = this.#options.art;
    const { gestureFrame, postureFrame } = pose;
    return Math.min(
      findNextChange(animations.get(this.#findPosture(pose)), postureFrame) - postureFrame,
      findNextChange(animations.get(this.#findGesture(pose)), gestureFrame) - gestureFrame,
    );
  }

  #poseStill(figure: string, direction = PORTRAIT_ROTATION): readonly PosedLayer[] {
    return this.#poseLayers({
      figure: readPetFigure(figure),
      pet: {
        bodyRotation: direction,
        headRotation: direction,
        isRidden: false,
        petPosture: STILL_POSTURE,
      },
      gesture: undefined,
      postureFrame: 0,
      gestureFrame: 0,
    });
  }

  #poseLayers(pose: PetPose): readonly PosedLayer[] {
    const { art } = this.#options;
    const layers = art.directions.get(chooseDirection(art, pose.pet.bodyRotation)) ?? [];
    return layers
      .map(({ tag }, layerIndex) => {
        const isHidden = tag === SADDLE_TAG && (pose.pet.isRidden || pose.pet.petPosture === 'lay');
        return isHidden ? undefined : this.#poseLayer(pose, layerIndex, HEAD_TAGS.has(tag));
      })
      .filter((layer) => layer !== undefined)
      .toSorted((first, second) => first.depth - second.depth);
  }

  #poseLayer(pose: PetPose, layerIndex: number, isHead: boolean): PosedLayer | undefined {
    const { art } = this.#options;
    const direction = chooseDirection(art, isHead ? pose.pet.headRotation : pose.pet.bodyRotation);
    const layer = art.directions.get(direction)?.[layerIndex];
    if (!layer) return undefined;
    const frames = this.#findFrames(pose, layerIndex, direction);
    const { paletteNumber, suffix } = chooseCustomPart(pose.figure, layerIndex);
    const frameNumber = frames.at(-1)?.frameNumber ?? 0;
    const name = `${art.name}_64_${LAYER_LETTERS[layerIndex]}_${direction}_${frameNumber}${suffix}`;
    const asset = art.assets.get(name);
    if (!asset) return undefined;
    return {
      depth: layer.z + layerIndex,
      isHead,
      image: {
        ...asset,
        frame: this.#recolorFrame(name, asset, paletteNumber),
        offsetX: frames.reduce((offset, { x }) => offset + x, asset.offsetX + layer.x),
        offsetY: frames.reduce((offset, { y }) => offset + y, asset.offsetY + layer.y),
        tint: pose.figure.tint,
        alpha: 1,
        blend: layer.blend,
      },
    };
  }

  #findFrames(pose: PetPose, layerIndex: number, direction: number) {
    const { animations } = this.#options.art;
    const posture = animations.get(this.#findPosture(pose))?.get(layerIndex);
    const gesture = animations.get(this.#findGesture(pose))?.get(layerIndex);
    return [
      ...(hasFrames(posture) ? [findAnimationFrame(posture, pose.postureFrame, direction)] : []),
      ...(hasFrames(gesture) ? [findAnimationFrame(gesture, pose.gestureFrame, direction)] : []),
    ];
  }

  #findPosture({ pet }: PetPose): number {
    const { postures } = this.#options;
    return postures.get(pet.petPosture) ?? postures.values().next().value ?? 0;
  }

  #findGesture({ gesture = '', pet }: PetPose): number {
    return pet.petPosture === DEAD_POSTURE ? Number.NaN : (this.#options.gestures.get(gesture) ?? Number.NaN);
  }

  #recolorFrame(name: string, { frame, hasPalette }: SpriteAsset, paletteNumber: number): Frame {
    const colors = this.#options.palettes.get(paletteNumber);
    if (!hasPalette || !colors) return frame;
    const frameKey = `${name}@${paletteNumber}`;
    const palette = this.#palettes.get(paletteNumber) ?? recolorPalette(frame.sheet.palette, colors);
    const recoloredFrame = this.#frames.get(frameKey) ?? { ...frame, sheet: { ...frame.sheet, palette } };
    this.#palettes.set(paletteNumber, palette);
    this.#frames.set(frameKey, recoloredFrame);
    return recoloredFrame;
  }
}

export const readPetArt = (name: string, bundle: ArtBundle): PetArt | undefined => {
  const art = readFurnitureArt(name, bundle);
  const { gestures, postures } = readObject(findRoomVisualization(bundle.description));
  return (
    art &&
    new PetArt({
      art,
      postures: readAnimationNumbers(readObject(postures)['postures']),
      gestures: readAnimationNumbers(gestures),
      palettes: readColorPalettes(readObject(bundle.description)['palettes']),
    })
  );
};
