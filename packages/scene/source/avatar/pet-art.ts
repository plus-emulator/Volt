import type { Avatar } from '@volt/world';
import { findPlayingAnimation, type PlayingAnimation } from '../furniture/animation-queue.ts';
import {
  findAnimationFrame,
  findNextChange,
  findTransitions,
  type LayerAnimation,
} from '../furniture/furniture-animation.ts';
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
import { chooseCustomPart, type PetFigure, readPetFigure } from './pet-figure.ts';
import {
  type BreedColors,
  type ColorPalette,
  readBreedColors,
  readCoats,
  readColorPalettes,
  recolorPalette,
} from './recolor-palette.ts';

const HEAD_TAGS = new Set(['head', 'hair']);
const SADDLE_TAG = 'saddle';
const RIDER_LAYER = 10;
const STILL_POSTURE = 'std';
const DEAD_POSTURE = 'ded';
const PORTRAIT_ROTATION = 2;
const FIRST_ANIMATION = 0;
const SHADOW = { tint: 0xffffff, alpha: 48 / 255, blend: 'normal' } as const;

export interface PetPose {
  readonly figure: PetFigure;
  readonly pet: Pick<Avatar, 'bodyRotation' | 'headRotation' | 'isRidden' | 'petPosture'>;
  readonly gesture: string | undefined;
  readonly postureQueue: readonly number[];
  readonly postureFrame: number;
  readonly gestureFrame: number;
}

interface PlayedPose extends PetPose {
  readonly playingPosture: PlayingAnimation;
}

type AnimationNumbers = ReadonlyMap<string, number>;

interface PetArtOptions {
  readonly art: FurnitureArt;
  readonly postures: AnimationNumbers;
  readonly gestures: AnimationNumbers;
  readonly palettes: ReadonlyMap<number, ColorPalette>;
  readonly breedColors: ReadonlyMap<number, BreedColors>;
  readonly coats: ReadonlyMap<number, number>;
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

export class PetArt {
  readonly #options: PetArtOptions;
  readonly #palettes = new Map<number, Uint32Array>();
  readonly #frames = new Map<string, Frame>();

  constructor(options: PetArtOptions) {
    this.#options = options;
  }

  get breedColors(): ReadonlyMap<number, BreedColors> {
    return this.#options.breedColors;
  }

  get coats(): ReadonlyMap<number, number> {
    return this.#options.coats;
  }

  findShadow({ bodyRotation }: Avatar): SpriteImage | undefined {
    const { art } = this.#options;
    const asset = art.assets.get(`${art.name}_64_sd_${chooseDirection(art, bodyRotation)}_0`);
    return asset && { ...asset, ...SHADOW };
  }

  portray(figure: string, direction?: number): readonly SpriteImage[] {
    const layers = this.#poseStill(figure, direction);
    const headLayers = layers.filter(({ isHead }) => isHead);
    return (headLayers.length > 0 ? headLayers : layers).map(({ image }) => image);
  }

  drawFullFigure(figure: string, direction?: number, posture?: string): readonly SpriteImage[] {
    return this.#poseStill(figure, direction, posture).map(({ image }) => image);
  }

  planPosture(queue: readonly number[], posture: string): readonly number[] {
    const next = this.#findPosture(posture);
    const previous = queue.at(-1);
    if (previous === next) return queue;
    const { animations } = this.#options.art;
    const transitions = findTransitions(previous ?? FIRST_ANIMATION, next);
    return [...transitions.filter((animationNumber) => animations.has(animationNumber)), next];
  }

  listUnplayed(queue: readonly number[], elapsedFrames: number): readonly number[] {
    return queue.slice(findPlayingAnimation(this.#options.art, queue, elapsedFrames).position);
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
    const { art } = this.#options;
    const { gestureFrame, postureFrame, postureQueue } = pose;
    return Math.min(
      findPlayingAnimation(art, postureQueue, postureFrame).nextChange - postureFrame,
      findNextChange(art.animations.get(this.#findGesture(pose)), gestureFrame) - gestureFrame,
    );
  }

  #poseStill(figure: string, direction = PORTRAIT_ROTATION, posture = STILL_POSTURE): readonly PosedLayer[] {
    return this.#poseLayers({
      figure: readPetFigure(figure),
      pet: {
        bodyRotation: direction,
        headRotation: direction,
        isRidden: false,
        petPosture: posture,
      },
      gesture: undefined,
      postureQueue: [this.#findPosture(posture)],
      postureFrame: 0,
      gestureFrame: 0,
    });
  }

  #poseLayers(pose: PetPose): readonly PosedLayer[] {
    const { art } = this.#options;
    const layers = art.directions.get(chooseDirection(art, pose.pet.bodyRotation)) ?? [];
    const played = { ...pose, playingPosture: findPlayingAnimation(art, pose.postureQueue, pose.postureFrame) };
    return layers
      .map(({ tag }, layerIndex) => {
        const isHidden = tag === SADDLE_TAG && (pose.pet.isRidden || pose.pet.petPosture === 'lay');
        return isHidden ? undefined : this.#poseLayer(played, layerIndex, HEAD_TAGS.has(tag));
      })
      .filter((layer) => layer !== undefined)
      .toSorted((first, second) => first.depth - second.depth);
  }

  #poseLayer(pose: PlayedPose, layerIndex: number, isHead: boolean): PosedLayer | undefined {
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

  #findFrames(pose: PlayedPose, layerIndex: number, direction: number) {
    const { animations } = this.#options.art;
    const { animation, elapsedFrames } = pose.playingPosture;
    const posture = animation?.get(layerIndex);
    const gesture = animations.get(this.#findGesture(pose))?.get(layerIndex);
    return [
      ...(hasFrames(posture) ? [findAnimationFrame(posture, elapsedFrames, direction)] : []),
      ...(hasFrames(gesture) ? [findAnimationFrame(gesture, pose.gestureFrame, direction)] : []),
    ];
  }

  #findPosture(posture: string): number {
    const { postures } = this.#options;
    return postures.get(posture) ?? postures.values().next().value ?? 0;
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
  const { palettes } = readObject(bundle.description);
  return (
    art &&
    new PetArt({
      art,
      postures: readAnimationNumbers(readObject(postures)['postures']),
      gestures: readAnimationNumbers(gestures),
      palettes: readColorPalettes(palettes),
      breedColors: readBreedColors(palettes),
      coats: readCoats(palettes),
    })
  );
};
