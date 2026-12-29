import { Subscribable } from './subscribable.ts';

export type NewThingKind = 'furniture' | 'pet' | 'bot' | 'badge' | 'habbicon';

export type NewThingId = number | string;

const NOTHING: ReadonlySet<NewThingId> = new Set();

export class NewThings extends Subscribable {
  readonly #idsByKind = new Map<NewThingKind, ReadonlySet<NewThingId>>();

  findIds(kind: NewThingKind): ReadonlySet<NewThingId> {
    return this.#idsByKind.get(kind) ?? NOTHING;
  }

  add(kind: NewThingKind, ids: Iterable<NewThingId>): void {
    this.#replace(kind, this.findIds(kind).union(new Set(ids)));
  }

  remove(kind: NewThingKind, ids: Iterable<NewThingId>): void {
    this.#replace(kind, this.findIds(kind).difference(new Set(ids)));
  }

  clear(kind: NewThingKind): void {
    this.#replace(kind, NOTHING);
  }

  #replace(kind: NewThingKind, ids: ReadonlySet<NewThingId>): void {
    if (ids.size === this.findIds(kind).size) return;
    this.#idsByKind.set(kind, ids);
    this.announce();
  }
}
