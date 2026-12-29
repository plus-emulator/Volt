export type NewThingKind = 'furniture' | 'pet' | 'bot' | 'badge' | 'habbicon';

export type NewThingId = number | string;

const NOTHING: ReadonlySet<NewThingId> = new Set();

export class NewThings {
  readonly #idsByKind = new Map<NewThingKind, ReadonlySet<NewThingId>>();
  readonly #listeners = new Set<() => void>();

  findIds(kind: NewThingKind): ReadonlySet<NewThingId> {
    return this.#idsByKind.get(kind) ?? NOTHING;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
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
    for (const listener of this.#listeners) listener();
  }
}
