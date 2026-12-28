import { type Avatar, type Expression, isStepFinished, locateAvatar, type Position, type Speech } from '@volt/world';
import { findFrameStart, readClockFrame } from '../animation-clock.ts';
import type { Sprite, SpriteImage } from '../sprite.ts';
import { type AvatarMarks, findNapChange, placeHeart, placeNapMark, placeTypingMark } from './avatar-marks.ts';
import { AvatarMood } from './avatar-mood.ts';
import { type BodyPose, poseActions } from './body-pose.ts';
import type { Dance } from './dance.ts';
import type { FigureArt } from './figure-art.ts';
import { placeAvatar, placeShadow } from './place-avatar.ts';
import type { EquippedFigure } from './wardrobe.ts';

const CLOCK_FRAMES_PER_FRAME = 2;

export class AvatarActor {
  readonly #mood = new AvatarMood();
  #avatar: Avatar;
  #art: FigureArt | undefined;
  #dance: Dance = [];
  #newSpeech: Speech | undefined;
  #newExpression: Expression | undefined;
  #signNumber: number | undefined;
  #sprites: readonly Sprite[] = [];
  #position: Position;
  #nextChangeAt = 0;

  constructor(avatar: Avatar) {
    this.#avatar = avatar;
    this.#position = avatar.position;
  }

  get avatar(): Avatar {
    return this.#avatar;
  }

  get equippedFigure(): EquippedFigure {
    const { carriedItemId, figure } = this.#avatar;
    return { figure, carriedItemId, signNumber: this.#signNumber };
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

  follow(avatar: Avatar): void {
    this.#avatar = avatar;
    this.#nextChangeAt = 0;
  }

  dress(art: FigureArt | undefined): void {
    this.#art = art;
    this.#nextChangeAt = 0;
  }

  dance(dance: Dance): void {
    this.#dance = dance;
    this.#nextChangeAt = 0;
  }

  speak(speech: Speech): void {
    this.#newSpeech = speech;
    this.#nextChangeAt = 0;
  }

  express(expression: Expression): void {
    this.#newExpression = expression;
    this.#signNumber = expression.signNumber ?? this.#signNumber;
    this.#nextChangeAt = 0;
  }

  update(now: number, marks: AvatarMarks): void {
    this.#position = locateAvatar(this.#avatar, now);
    this.#updateMood(now);
    if (!this.#art) {
      this.#nextChangeAt = Number.POSITIVE_INFINITY;
      return;
    }
    const frameNumber = Math.floor(readClockFrame(now) / CLOCK_FRAMES_PER_FRAME);
    const danceFrame = this.#findDanceFrame(frameNumber);
    const { images, isAnimated } = this.#art.pose({
      posture: this.#avatar.posture,
      bodyDirection: this.#avatar.bodyRotation,
      headDirection: this.#headDirection,
      body: danceFrame ?? this.#pose(frameNumber, now),
    });
    this.#sprites = this.#place([...images, ...this.#placeMarks(marks, now)], this.#art.shadow);
    const isPlaying = isAnimated || danceFrame !== undefined || this.#mood.isPlaying(now);
    this.#nextChangeAt = Math.min(
      this.#findMovementChange(now),
      this.#mood.findNextChange(this.#avatar, now),
      isPlaying ? findFrameStart((frameNumber + 1) * CLOCK_FRAMES_PER_FRAME) : Number.POSITIVE_INFINITY,
      this.#avatar.isAsleep ? findNapChange(now) : Number.POSITIVE_INFINITY,
    );
  }

  get #headDirection(): number {
    const { bodyRotation, headRotation, isAsleep, posture } = this.#avatar;
    const expression = this.#mood.expression?.name;
    const isStraight = isAsleep || posture === 'lay' || expression === 'kiss' || expression === 'laugh';
    return isStraight ? bodyRotation : headRotation;
  }

  #findDanceFrame(frameNumber: number): BodyPose | undefined {
    const isUpright = this.#avatar.posture === 'stand' || this.#avatar.posture === 'walk';
    return isUpright && !this.#mood.expression ? this.#dance[frameNumber % this.#dance.length] : undefined;
  }

  #pose(frameNumber: number, now: number): BodyPose {
    const { startedAt } = this.#mood.expression ?? {};
    const startFrame = startedAt === undefined ? 0 : Math.floor(readClockFrame(startedAt) / CLOCK_FRAMES_PER_FRAME);
    return poseActions(this.#mood.listActions(this.#avatar, now, frameNumber), frameNumber - startFrame);
  }

  #updateMood(now: number): void {
    if (this.#newSpeech) this.#mood.speak(this.#newSpeech, now);
    if (this.#newExpression) this.#mood.express(this.#newExpression, now);
    this.#newSpeech = undefined;
    this.#newExpression = undefined;
    this.#mood.update(this.#avatar, now);
  }

  #placeMarks(marks: AvatarMarks, now: number): readonly SpriteImage[] {
    const { bodyRotation, isAsleep, isTyping } = this.#avatar;
    const { expression } = this.#mood;
    return [
      ...(isTyping ? placeTypingMark(marks) : []),
      ...(isAsleep ? placeNapMark(marks, this.#avatar, now) : []),
      ...(expression?.name === 'kiss' ? placeHeart(marks, bodyRotation, now - expression.startedAt) : []),
    ];
  }

  #place(images: readonly SpriteImage[], shadow: SpriteImage | undefined): readonly Sprite[] {
    const body = placeAvatar(this.#avatar, this.#position, images);
    const hasShadow = this.#avatar.posture === 'stand' || this.#avatar.posture === 'walk';
    return shadow && hasShadow ? [placeShadow(this.#position, shadow), body] : [body];
  }

  #findMovementChange(now: number): number {
    const { step } = this.#avatar;
    return step && !isStepFinished(step, now) ? now : Number.POSITIVE_INFINITY;
  }
}
