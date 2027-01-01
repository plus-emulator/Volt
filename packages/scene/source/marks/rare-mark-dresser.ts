import type { Avatar, HolderReference, Player, Room } from '@volt/world';
import type { AvatarMarks } from '../avatar/avatar-marks.ts';
import { shiftMark, STANDARD_LAYING_DROP } from '../avatar/place-avatar.ts';
import type { Dresser } from '../dressers.ts';
import type { Sprite, SpriteImage } from '../sprite.ts';

const DEPTH_STEP = 0.0005;
const IGNORED_PLACE = { offsetX: -15, offsetY: -110 };
const NUMBER_PLACE = { offsetX: -8, offsetY: -105 };
const NUMBER_MILLISECONDS = 3000;
const NUMBER_DELAY = 400;
const NUMBER_FADE_MILLISECONDS = 330;
const NUMBER_RISE_MILLISECONDS = 165;
const FRAME_MILLISECONDS = 1000 / 24;

interface RareMarkSources {
  readonly room: Room;
  readonly player: Player;
  readonly marks: AvatarMarks;
}

interface ShownNumber {
  readonly number: number;
  readonly startedAt: number | undefined;
}

export class RareMarkDresser implements Dresser {
  readonly canDressFurniture = false;
  readonly #room: Room;
  readonly #player: Player;
  readonly #marks: AvatarMarks;
  readonly #numbers = new Map<number, ShownNumber>();
  #now = 0;

  constructor({ marks, player, room }: RareMarkSources) {
    this.#room = room;
    this.#player = player;
    this.#marks = marks;
  }

  get canDressAvatars(): boolean {
    return this.#numbers.size > 0 || this.#hasIgnoredPlayer();
  }

  get nextChangeAt(): number {
    return this.#numbers.size > 0 ? this.#now + FRAME_MILLISECONDS : Number.POSITIVE_INFINITY;
  }

  showNumber(roomIndex: number, number: number): void {
    if (number > 0) this.#numbers.set(roomIndex, { number, startedAt: undefined });
    else this.#numbers.delete(roomIndex);
  }

  clear(): void {
    this.#numbers.clear();
  }

  prepare(now: number): void {
    this.#now = now;
    for (const [roomIndex, { number, startedAt = now }] of this.#numbers) {
      if (now >= startedAt + NUMBER_MILLISECONDS) this.#numbers.delete(roomIndex);
      else this.#numbers.set(roomIndex, { number, startedAt });
    }
  }

  dress({ id, kind }: HolderReference, sprites: readonly Sprite[]): readonly Sprite[] {
    const avatar = kind === 'avatar' ? this.#room.avatars.get(id) : undefined;
    const body = avatar && sprites.find(({ owner }) => owner?.kind === 'avatar');
    if (!body) return sprites;
    const images = [...this.#markIgnored(avatar), ...this.#markNumber(id)];
    if (images.length === 0) return sprites;
    const shift = shiftMark(avatar, STANDARD_LAYING_DROP);
    return [...sprites, { ...body, x: body.x + shift.x, y: body.y + shift.y, depth: body.depth - DEPTH_STEP, images }];
  }

  #hasIgnoredPlayer(): boolean {
    const { ignoredIds } = this.#player;
    return ignoredIds.size > 0 && this.#room.avatars.values().some(({ accountId }) => ignoredIds.has(accountId));
  }

  #markIgnored({ accountId, isBlocked, kind }: Avatar): readonly SpriteImage[] {
    const isIgnored = kind === 'player' && !isBlocked && this.#player.ignoredIds.has(accountId);
    return isIgnored ? this.#place('ignored', IGNORED_PLACE, 1) : [];
  }

  #markNumber(roomIndex: number): readonly SpriteImage[] {
    const { number, startedAt = this.#now } = this.#numbers.get(roomIndex) ?? {};
    const elapsed = this.#now - startedAt - NUMBER_DELAY;
    if (number === undefined || elapsed < 0) return [];
    const offsetY = NUMBER_PLACE.offsetY - Math.floor(elapsed / NUMBER_RISE_MILLISECONDS);
    return this.#place(
      `number_${number}`,
      { ...NUMBER_PLACE, offsetY },
      Math.min(1, elapsed / NUMBER_FADE_MILLISECONDS),
    );
  }

  #place(name: string, place: typeof IGNORED_PLACE, alpha: number): readonly SpriteImage[] {
    const asset = this.#marks.get(name);
    return asset ? [{ ...asset, ...place, tint: 0xffffff, alpha, blend: 'normal' }] : [];
  }
}
