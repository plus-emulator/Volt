import { type Avatar, type Expression, isMoving, isRiding, locate, type Position, type Speech } from '@volt/world';
import { CLOCK_FRAMES_PER_POSE, countPoses, findFrameStart } from '../animation-clock.ts';
import type { Sprite, SpriteImage } from '../sprite.ts';
import { poseInArena } from './arena-pose.ts';
import { type AvatarEffect, listEffectFrames } from './avatar-effect.ts';
import { AvatarHabbicon } from './avatar-habbicon.ts';
import { type AvatarMarks, findNapChange, placeHeart, placeNapMark, placeTypingMark } from './avatar-marks.ts';
import { AvatarMood } from './avatar-mood.ts';
import { type BodyPose, poseActions } from './body-pose.ts';
import type { Dance } from './dance.ts';
import { EffectPlayer, type PlayedEffect } from './effect-player.ts';
import type { FigureArt } from './figure-art.ts';
import type { HabbiconArt } from './habbicon-art.ts';
import { findDrawnRotation, findGroundShift, placeAvatar, placeShadow } from './place-avatar.ts';
import { placeEffect } from './place-effect.ts';
import { type PosedFrame, STILL_FRAME } from './posed-frame.ts';
import { poseSixSeven } from './six-seven.ts';
import { poseStandIn, type ShownPose, STAND_IN_OPACITY } from './stand-in-pose.ts';
import type { EquippedFigure } from './wardrobe.ts';

const DIRECTION_COUNT = 8;

export class AvatarActor {
  readonly #mood = new AvatarMood();
  readonly #habbicon = new AvatarHabbicon();
  readonly #effects = new EffectPlayer();
  #avatar: Avatar;
  #art: FigureArt | undefined;
  #dance: Dance = [];
  #newSpeech: Speech | undefined;
  #newGesture: string | undefined;
  #newExpression: Expression | undefined;
  #signNumber: number | undefined;
  #shownPose: ShownPose | undefined;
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

  get playedEffectNumber(): number {
    return this.#effects.effectNumber;
  }

  get roomIndex(): number {
    return this.#avatar.roomIndex;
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
    return this.#art !== undefined && this.#shownPose?.art !== this.#art;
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

  playEffect(stages: readonly PlayedEffect[]): void {
    this.#effects.start(stages);
    this.#nextChangeAt = 0;
  }

  speak(speech: Speech): void {
    this.#newSpeech = speech;
    this.#nextChangeAt = 0;
  }

  gesture(name: string): void {
    this.#newGesture = name;
    this.#nextChangeAt = 0;
  }

  express(expression: Expression): void {
    this.#newExpression = expression;
    this.#signNumber = expression.signNumber ?? this.#signNumber;
    this.#nextChangeAt = 0;
  }

  showHabbicon(art: HabbiconArt): void {
    this.#habbicon.show(art);
    this.#nextChangeAt = 0;
  }

  update(now: number, marks: AvatarMarks, standIn: FigureArt | undefined): void {
    this.#position = locate(this.#avatar, now);
    this.#updateMood(now);
    this.#habbicon.update(now);
    this.#effects.update(now);
    const art = this.#art ?? standIn;
    if (!art) {
      this.#nextChangeAt = Number.POSITIVE_INFINITY;
      return;
    }
    if (!this.#shownPose || this.#nextChangeAt === 0 || now >= this.#shownPose.endsAt) {
      this.#shownPose = art === this.#art ? this.#poseFigure(art, marks, now) : poseStandIn(art, this.#avatar, now);
    }
    this.#sprites = this.#place(this.#shownPose);
    this.#nextChangeAt = isMoving(this.#avatar, now) ? now : this.#shownPose.endsAt;
  }

  #poseFigure(art: FigureArt, marks: AvatarMarks, now: number): ShownPose {
    const frameNumber = countPoses(now);
    const danceFrame = this.#findDanceFrame(frameNumber);
    const effectFrames = listEffectFrames(this.#effect, this.#avatar);
    const effectFrame = effectFrames[frameNumber % effectFrames.length] ?? STILL_FRAME;
    const { images, isAnimated } = art.pose({
      posture: this.#avatar.posture,
      bodyDirection: this.#turn(this.#avatar.bodyRotation),
      headDirection: this.#turn(this.#headDirection),
      body: danceFrame ?? this.#pose(frameNumber, now, effectFrame),
      effect: this.#effect,
      isSilhouette: this.#avatar.isBlocked,
    });
    const isActive = isMoving(this.#avatar, now) || this.#mood.isPlaying(now);
    const isPlaying = isActive || isAnimated || danceFrame !== undefined || effectFrames.length > 1;
    return {
      art,
      images: [...images, ...this.#placeMarks(marks, now)],
      effectFrame,
      endsAt: Math.min(
        this.#findQuietChange(now),
        isPlaying ? findFrameStart((frameNumber + 1) * CLOCK_FRAMES_PER_POSE) : Number.POSITIVE_INFINITY,
      ),
    };
  }

  get #effect(): AvatarEffect | undefined {
    return this.#effects.effect;
  }

  get #isUpright(): boolean {
    return this.#avatar.posture === 'stand' || this.#avatar.posture === 'walk';
  }

  get #headDirection(): number {
    const { bodyRotation, headRotation, isAsleep, posture } = this.#avatar;
    const expression = this.#mood.expression?.name;
    const isStraight = isAsleep || posture === 'lay' || expression === 'kiss' || expression === 'laugh';
    return isStraight ? bodyRotation : headRotation;
  }

  #findDanceFrame(frameNumber: number): BodyPose | undefined {
    const { expression } = this.#mood;
    if (expression?.name === 'sixSeven') return poseSixSeven(frameNumber);
    return this.#isUpright && !this.#effect?.hasBodyPose && !expression
      ? this.#dance[frameNumber % this.#dance.length]
      : undefined;
  }

  #turn(rotation: number): number {
    return (findDrawnRotation(rotation, this.#avatar) + (this.#effect?.turn ?? 0)) % DIRECTION_COUNT;
  }

  #pose(frameNumber: number, now: number, effectFrame: PosedFrame): BodyPose {
    const { startedAt } = this.#mood.expression ?? {};
    const startFrame = startedAt === undefined ? 0 : countPoses(startedAt);
    const body = poseActions({
      actions: this.#mood.listActions(this.#avatar, now, frameNumber),
      frameNumber: frameNumber - startFrame,
      effectRegions: effectFrame.regions,
    });
    const { arenaPose, bodyRotation: direction } = this.#avatar;
    return arenaPose
      ? poseInArena(body, arenaPose, { direction, elapsedFrames: countPoses(now) - countPoses(arenaPose.startedAt) })
      : body;
  }

  #updateMood(now: number): void {
    if (this.#newSpeech) this.#mood.speak(this.#newSpeech, now);
    if (this.#newGesture) this.#mood.gesture(this.#newGesture, now);
    if (this.#newExpression) this.#mood.express(this.#newExpression, now);
    this.#newSpeech = undefined;
    this.#newGesture = undefined;
    this.#newExpression = undefined;
    this.#mood.update(this.#avatar, now);
  }

  #placeMarks(marks: AvatarMarks, now: number): readonly SpriteImage[] {
    const { isAsleep, isTyping } = this.#avatar;
    const { expression } = this.#mood;
    return [
      ...(isTyping ? placeTypingMark(marks, this.#avatar) : []),
      ...(isAsleep ? placeNapMark(marks, this.#avatar, now) : []),
      ...this.#habbicon.place(this.#avatar, now),
      ...(expression?.name === 'kiss' ? placeHeart(marks, this.#avatar, now - expression.startedAt) : []),
    ];
  }

  #place({ art, effectFrame, images }: ShownPose): readonly Sprite[] {
    const body = placeAvatar(this.#avatar, this.#position, images);
    const effect = art === this.#art ? this.#effect : undefined;
    const sprites = effect
      ? placeEffect(effect, {
          body,
          frame: effectFrame,
          direction: this.#turn(this.#avatar.bodyRotation),
          groundShift: findGroundShift(this.#avatar),
        })
      : [art === this.#art ? body : { ...body, opacity: STAND_IN_OPACITY }];
    const hasShadow = art.shadow !== undefined && this.#isUpright && !isRiding(this.#avatar);
    return hasShadow ? [placeShadow(this.#position, art.shadow), ...sprites] : sprites;
  }

  #findQuietChange(now: number): number {
    if (this.#mood.expression && isMoving(this.#avatar, now)) return now;
    return Math.min(
      this.#mood.findNextChange(this.#avatar, now),
      this.#habbicon.findNextChange(now),
      this.#effects.nextChangeAt,
      this.#avatar.isAsleep ? findNapChange(now) : Number.POSITIVE_INFINITY,
    );
  }
}
