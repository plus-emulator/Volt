import { type Point, projectPosition, type RoomScene } from '@volt/scene';
import { locateHolder } from '@volt/scene/wired';
import { type Cinematic, type CinematicAim, isFading, readFade, type ScreenEffectName } from '@volt/world';
import type { Director, Framing } from './framing.ts';

const FOLLOW_SPEED = 6;
const SLOWEST_FOLLOW = 60;
const LONGEST_FRAME = 50;
const REACHED_DISTANCE = 0.5;
const DIZZY_SWAY: Point = { x: 36, y: 18 };
const SHOCK_SHAKE: Point = { x: 12, y: 12 };

const wave = (now: number, amplitude: Point, frequency: Point): Point => ({
  x: Math.sin(now * frequency.x) * amplitude.x,
  y: Math.sin(now * frequency.y + 1.3) * amplitude.y,
});

const addPoints = (points: readonly Point[]): Point =>
  points.reduce((sum, { x, y }) => ({ x: sum.x + x, y: sum.y + y }), { x: 0, y: 0 });

const mixPoints = (from: Point, to: Point, share: number): Point => ({
  x: from.x + (to.x - from.x) * share,
  y: from.y + (to.y - from.y) * share,
});

export class CinematicDirector implements Director {
  readonly #cinematic: Cinematic;
  readonly #scene: RoomScene;
  #aim: CinematicAim | undefined;
  #startFocus: Point = { x: 0, y: 0 };
  #lastFrameAt = 0;
  #isFollowing = false;

  constructor(cinematic: Cinematic, scene: RoomScene) {
    this.#cinematic = cinematic;
    this.#scene = scene;
  }

  findNextChange(now: number): number {
    const { aim, effects, shake, zoomSteps } = this.#cinematic;
    const isMoving = aim?.kind === 'move' && isFading(aim.progress, now);
    const isShaking = effects.some(({ endsAt, hasShake, name }) => endsAt > now && (hasShake || name === 'dizziness'));
    const isBusy = [isMoving, isShaking, this.#isFollowing, isFading(shake, now), isFading(zoomSteps, now)];
    return isBusy.includes(true) ? now : Number.POSITIVE_INFINITY;
  }

  direct(focus: Point, now: number): Framing {
    const { aim, zoomSteps } = this.#cinematic;
    if (aim !== this.#aim) this.#startFocus = focus;
    this.#aim = aim;
    this.#isFollowing = false;
    const elapsed = Math.min(now - this.#lastFrameAt, LONGEST_FRAME);
    this.#lastFrameAt = now;
    return { focus: this.#aimAt(focus, { now, elapsed }), zoom: 2 ** readFade(zoomSteps, now), sway: this.#sway(now) };
  }

  #aimAt(focus: Point, { elapsed, now }: { readonly elapsed: number; readonly now: number }): Point {
    const aim = this.#aim;
    const place = aim && locateHolder(this.#scene, aim.holder);
    if (aim?.kind === 'move') {
      const { x, y } = projectPosition(aim.position);
      const target = place ? { x: x + place.center.x - place.foot.x, y: y + place.center.y - place.foot.y } : { x, y };
      return mixPoints(this.#startFocus, target, readFade(aim.progress, now));
    }
    return place ? this.#follow(focus, place.center, elapsed) : focus;
  }

  #follow(focus: Point, target: Point, elapsed: number): Point {
    const distance = Math.hypot(target.x - focus.x, target.y - focus.y);
    this.#isFollowing = distance > REACHED_DISTANCE;
    if (!this.#isFollowing) return target;
    const seconds = elapsed / 1000;
    const share = Math.max(1 - Math.exp(-FOLLOW_SPEED * seconds), (SLOWEST_FOLLOW * seconds) / distance);
    return mixPoints(focus, target, Math.min(share, 1));
  }

  #sway(now: number): Point {
    const strength = readFade(this.#cinematic.shake, now);
    const shocked = this.#readShaking('shock', now);
    const dizzy = this.#readShaking('dizziness', now);
    return addPoints([
      wave(now, { x: strength, y: strength }, { x: 0.113, y: 0.157 }),
      wave(now, { x: SHOCK_SHAKE.x * shocked, y: SHOCK_SHAKE.y * shocked }, { x: 0.13, y: 0.17 }),
      wave(now, { x: DIZZY_SWAY.x * dizzy, y: DIZZY_SWAY.y * dizzy }, { x: 0.0018, y: 0.0024 }),
    ]);
  }

  #readShaking(name: ScreenEffectName, now: number): number {
    const effect = this.#cinematic.effects.find((shown) => shown.name === name && shown.endsAt > now);
    return effect && (effect.hasShake || name === 'dizziness') ? readFade(effect.strength, now) : 0;
  }
}
