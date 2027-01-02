import type { Room } from '@volt/world';
import type { AvatarActor } from './avatar-actor.ts';
import type { PetActor } from './pet-actor.ts';

type Actor = AvatarActor | PetActor;

const OWN_AVATAR_RANK = -1;

export class FirstPoses {
  readonly #room: Room;
  readonly #chosen: Actor[] = [];

  constructor(room: Room) {
    this.#room = room;
  }

  has(actor: Actor): boolean {
    return this.#chosen.includes(actor);
  }

  choose(actors: Iterable<Actor>, now: number, most: number): void {
    const chosen = this.#chosen;
    chosen.length = 0;
    for (const actor of actors) {
      if (!actor.hasUnshownArt || actor.nextChangeAt > now) continue;
      const rank = this.#rank(actor);
      let place = chosen.length;
      for (let before = chosen[place - 1]; before && rank < this.#rank(before); ) {
        chosen[place] = before;
        place -= 1;
        before = chosen[place - 1];
      }
      chosen[place] = actor;
      chosen.length = Math.min(chosen.length, most);
    }
  }

  #rank({ avatar, position }: Actor): number {
    if (avatar.isOwn) return OWN_AVATAR_RANK;
    const door = this.#room.entryTile;
    return door ? (position.x - door.x) ** 2 + (position.y - door.y) ** 2 : 0;
  }
}
