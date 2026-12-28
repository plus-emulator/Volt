import type { Expression, Position, Room, RoomChange } from '@volt/world';
import { AvatarActor } from './avatar-actor.ts';
import type { AvatarMarks } from './avatar-marks.ts';
import type { Dance } from './dance.ts';
import type { FigureArt } from './figure-art.ts';
import type { EquippedFigure } from './wardrobe.ts';

export interface AvatarArtSource {
  readonly loadAvatarMarks: () => Promise<AvatarMarks>;
  readonly loadDance: (danceNumber: number) => Promise<Dance>;
  readonly loadFigureArt: (equippedFigure: EquippedFigure) => Promise<FigureArt | undefined>;
}

const isSameFigure = (first: EquippedFigure, second: EquippedFigure): boolean =>
  first.figure === second.figure &&
  first.carriedItemId === second.carriedItemId &&
  first.signNumber === second.signNumber;

export class AvatarCast {
  readonly #room: Room;
  readonly #artSource: AvatarArtSource;
  readonly #onChange: () => void;
  readonly #actors = new Map<number, AvatarActor>();
  #marks: AvatarMarks = new Map();

  constructor(room: Room, artSource: AvatarArtSource, onChange: () => void) {
    this.#room = room;
    this.#artSource = artSource;
    this.#onChange = onChange;
    void this.#loadMarks();
  }

  get actors(): IteratorObject<AvatarActor> {
    return this.#actors.values();
  }

  get nextChangeAt(): number {
    return this.#actors
      .values()
      .reduce((earliest, { nextChangeAt }) => Math.min(earliest, nextChangeAt), Number.POSITIVE_INFINITY);
  }

  locate(roomIndex: number): Position | undefined {
    return this.#actors.get(roomIndex)?.position;
  }

  follow(change: RoomChange): void {
    if (change.kind === 'cleared') this.#actors.clear();
    if (change.kind === 'avatar') this.#followAvatar(change.roomIndex);
    if (change.kind === 'expression') this.#express(change.roomIndex, change.expression);
    if (change.kind === 'speech') this.#actors.get(change.speech.speaker.roomIndex)?.speak(change.speech);
  }

  update(now: number): boolean {
    let hasChanged = false;
    for (const actor of this.#actors.values()) {
      if (actor.nextChangeAt > now) continue;
      actor.update(now, this.#marks);
      hasChanged = true;
    }
    return hasChanged;
  }

  #followAvatar(roomIndex: number): void {
    const avatar = this.#room.avatars.get(roomIndex);
    if (!avatar) {
      this.#actors.delete(roomIndex);
      return;
    }
    const actor = this.#actors.get(roomIndex) ?? new AvatarActor(avatar);
    const { danceNumber } = actor.avatar;
    const { equippedFigure } = actor;
    const isNew = !this.#actors.has(roomIndex);
    this.#actors.set(roomIndex, actor);
    actor.follow(avatar);
    if (isNew || !isSameFigure(actor.equippedFigure, equippedFigure)) void this.#dress(actor);
    if (isNew || avatar.danceNumber !== danceNumber) void this.#teachDance(actor);
  }

  #express(roomIndex: number, expression: Expression): void {
    const actor = this.#actors.get(roomIndex);
    if (!actor) return;
    actor.express(expression);
    if (expression.name === 'sign') void this.#dress(actor);
  }

  async #dress(actor: AvatarActor): Promise<void> {
    const { avatar, equippedFigure } = actor;
    if (avatar.kind === 'pet') return;
    const art = await this.#artSource.loadFigureArt(equippedFigure);
    if (!isSameFigure(actor.equippedFigure, equippedFigure)) return;
    actor.dress(art);
    this.#onChange();
  }

  async #teachDance(actor: AvatarActor): Promise<void> {
    const { danceNumber } = actor.avatar;
    const dance = danceNumber > 0 ? await this.#artSource.loadDance(danceNumber) : [];
    if (actor.avatar.danceNumber !== danceNumber) return;
    actor.dance(dance);
    this.#onChange();
  }

  async #loadMarks(): Promise<void> {
    this.#marks = await this.#artSource.loadAvatarMarks();
  }
}
