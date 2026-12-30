import { type Avatar, isMoving, locate, type Position } from '@volt/world';
import { alignToPose, findFrameStart, readClockFrame } from '../animation-clock.ts';
import { measureDepth, projectPosition } from '../projection.ts';
import type { Sprite } from '../sprite.ts';
import type { PetArt, PosedPet } from './pet-art.ts';
import { readPetFigure } from './pet-figure.ts';
import { AVATAR_DEPTH, placeShadow } from './place-avatar.ts';

const RIDER_CLEARANCE = 0.001;
const GESTURE_MILLISECONDS = 3000;

interface Gesture {
  readonly name: string;
  readonly startFrame: number;
  readonly endsAt: number;
}

const surroundRider = (body: Sprite, beforeRider: Sprite['images']): readonly Sprite[] => [
  { ...body, depth: body.depth + RIDER_CLEARANCE },
  { ...body, depth: body.depth - RIDER_CLEARANCE, images: beforeRider },
];

export class PetActor {
  #pet: Avatar;
  #art: PetArt | undefined;
  #newGesture: string | undefined;
  #gesture: Gesture | undefined;
  #postureStartFrame: number | undefined;
  #sprites: readonly Sprite[] = [];
  #position: Position;
  #nextChangeAt = 0;

  constructor(pet: Avatar) {
    this.#pet = pet;
    this.#position = pet.position;
  }

  get avatar(): Avatar {
    return this.#pet;
  }

  get roomIndex(): number {
    return this.#pet.roomIndex;
  }

  get position(): Position {
    return this.#position;
  }

  get sprites(): readonly Sprite[] {
    return this.#sprites;
  }

  get nextChangeAt(): number {
    return this.#nextChangeAt;
  }

  get hasUnshownArt(): boolean {
    return this.#art !== undefined && this.#sprites.length === 0;
  }

  follow(pet: Avatar): void {
    const isSamePose = pet.petPosture === this.#pet.petPosture && pet.bodyRotation === this.#pet.bodyRotation;
    if (!isSamePose) this.#postureStartFrame = undefined;
    this.#pet = pet;
    this.#nextChangeAt = 0;
  }

  dress(art: PetArt | undefined): void {
    this.#art = art;
    this.#nextChangeAt = 0;
  }

  gesture(name: string): void {
    this.#newGesture = name;
    this.#nextChangeAt = 0;
  }

  update(now: number): void {
    const clockFrame = readClockFrame(now);
    this.#position = locate(this.#pet, now);
    this.#updateGesture(now, clockFrame);
    this.#postureStartFrame ??= alignToPose(clockFrame);
    this.#nextChangeAt = this.#art ? this.#draw(this.#art, now, clockFrame) : Number.POSITIVE_INFINITY;
  }

  #draw(art: PetArt, now: number, clockFrame: number): number {
    const pose = {
      figure: readPetFigure(this.#pet.figure),
      pet: this.#pet,
      gesture: this.#gesture?.name,
      postureFrame: clockFrame - (this.#postureStartFrame ?? clockFrame),
      gestureFrame: clockFrame - (this.#gesture?.startFrame ?? clockFrame),
    };
    this.#sprites = this.#place(art, art.pose(pose));
    return Math.min(
      isMoving(this.#pet, now) ? now : Number.POSITIVE_INFINITY,
      this.#gesture?.endsAt ?? Number.POSITIVE_INFINITY,
      findFrameStart(clockFrame + art.countFramesToChange(pose)),
    );
  }

  #updateGesture(now: number, clockFrame: number): void {
    if (this.#gesture && now >= this.#gesture.endsAt) this.#gesture = undefined;
    if (this.#newGesture === undefined) return;
    this.#gesture = { name: this.#newGesture, startFrame: alignToPose(clockFrame), endsAt: now + GESTURE_MILLISECONDS };
    this.#newGesture = undefined;
  }

  #place(art: PetArt, { beforeRider, behindRider }: PosedPet): readonly Sprite[] {
    const { x, y } = projectPosition(this.#position);
    const shadow = art.findShadow(this.#pet);
    const body: Sprite = {
      x: Math.round(x),
      y: Math.round(y),
      depth: measureDepth(this.#position) + AVATAR_DEPTH,
      images: behindRider,
      owner: { kind: 'avatar', roomIndex: this.#pet.roomIndex },
    };
    return [
      ...(shadow ? [placeShadow(this.#position, shadow)] : []),
      ...(this.#pet.isRidden ? surroundRider(body, beforeRider) : [body]),
    ];
  }
}
