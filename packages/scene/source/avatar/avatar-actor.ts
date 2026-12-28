import { type Avatar, isStepFinished, locateAvatar, type Position, type Speech } from '@volt/world';
import { findFrameStart, readClockFrame } from '../animation-clock.ts';
import type { Sprite } from '../sprite.ts';
import { placeAvatar, placeShadow, poseAvatar } from './compose-avatar.ts';
import type { FigureArt } from './figure-art.ts';

const CLOCK_FRAMES_PER_FRAME = 2;
const GESTURE_MILLISECONDS = 3000;
const MILLISECONDS_PER_WORD = 1000;

const ignorePast = (time: number, now: number): number => (time > now ? time : Number.POSITIVE_INFINITY);

export class AvatarActor {
  #avatar: Avatar;
  #art: FigureArt | undefined;
  #newSpeech: Speech | undefined;
  #speakingUntil = 0;
  #gestureUntil = 0;
  #gesture = 0;
  #sprites: readonly Sprite[] = [];
  #position: Position;
  #nextChangeAt = 0;

  constructor(avatar: Avatar) {
    this.#avatar = avatar;
    this.#position = avatar.position;
  }

  get figure(): string {
    return this.#avatar.figure;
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

  speak(speech: Speech): void {
    this.#newSpeech = speech;
    this.#nextChangeAt = 0;
  }

  update(now: number): void {
    this.#position = locateAvatar(this.#avatar, now);
    this.#startSpeaking(now);
    if (!this.#art) {
      this.#nextChangeAt = Number.POSITIVE_INFINITY;
      return;
    }
    const expression = {
      isSpeaking: now < this.#speakingUntil,
      gesture: now < this.#gestureUntil ? this.#gesture : 0,
    };
    const frameNumber = Math.floor(readClockFrame(now) / CLOCK_FRAMES_PER_FRAME);
    const { images, isAnimated } = this.#art.pose(poseAvatar(this.#avatar, expression), frameNumber);
    const body = placeAvatar(this.#avatar, this.#position, images);
    const { shadow } = this.#art;
    const hasShadow = this.#avatar.posture === 'stand' || this.#avatar.posture === 'walk';
    this.#sprites = shadow && hasShadow ? [placeShadow(this.#position, shadow), body] : [body];
    this.#nextChangeAt = Math.min(
      this.#findMovementChange(now),
      isAnimated ? findFrameStart((frameNumber + 1) * CLOCK_FRAMES_PER_FRAME) : Number.POSITIVE_INFINITY,
      ignorePast(this.#speakingUntil, now),
      ignorePast(this.#gestureUntil, now),
    );
  }

  #startSpeaking(now: number): void {
    if (!this.#newSpeech) return;
    const { gesture, text } = this.#newSpeech;
    this.#newSpeech = undefined;
    this.#speakingUntil = now + text.split(' ').length * MILLISECONDS_PER_WORD;
    this.#gesture = gesture;
    this.#gestureUntil = now + GESTURE_MILLISECONDS;
  }

  #findMovementChange(now: number): number {
    const { step } = this.#avatar;
    return step && !isStepFinished(step, now) ? now : Number.POSITIVE_INFINITY;
  }
}
