import type { Avatar, Position, Room, Speech } from '@volt/world';
import { AvatarActor } from './avatar-actor.ts';
import type { FigureArt } from './figure-art.ts';

type FigureArtLoader = (figure: string) => Promise<FigureArt | undefined>;

export class AvatarCast {
  readonly #room: Room;
  readonly #loadFigureArt: FigureArtLoader;
  readonly #onChange: () => void;
  readonly #actors = new Map<number, AvatarActor>();

  constructor(room: Room, loadFigureArt: FigureArtLoader, onChange: () => void) {
    this.#room = room;
    this.#loadFigureArt = loadFigureArt;
    this.#onChange = onChange;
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

  clear(): void {
    this.#actors.clear();
  }

  follow(roomIndex: number): void {
    const avatar = this.#room.avatars.get(roomIndex);
    if (!avatar) {
      this.#actors.delete(roomIndex);
      return;
    }
    const knownActor = this.#actors.get(roomIndex);
    const actor = knownActor ?? new AvatarActor(avatar);
    this.#actors.set(roomIndex, actor);
    const hasNewFigure = !knownActor || knownActor.figure !== avatar.figure;
    actor.follow(avatar);
    if (hasNewFigure && avatar.kind !== 'pet') void this.#dress(actor, avatar);
  }

  update(now: number): boolean {
    let hasChanged = false;
    for (const actor of this.#actors.values()) {
      if (actor.nextChangeAt > now) continue;
      actor.update(now);
      hasChanged = true;
    }
    return hasChanged;
  }

  speak(speech: Speech): void {
    this.#actors.get(speech.speaker.roomIndex)?.speak(speech);
  }

  async #dress(actor: AvatarActor, { figure }: Avatar): Promise<void> {
    const art = await this.#loadFigureArt(figure);
    if (actor.figure !== figure) return;
    actor.dress(art);
    this.#onChange();
  }
}
