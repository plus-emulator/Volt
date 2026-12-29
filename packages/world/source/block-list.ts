import type { NamedPlayer } from './ownership.ts';

export class BlockList {
  #blockedIds: ReadonlySet<number> = new Set();
  #namesById: ReadonlyMap<number, string> = new Map();
  readonly #awaitedIds = new Set<number>();
  readonly #listeners = new Set<() => void>();

  get blockedIds(): ReadonlySet<number> {
    return this.#blockedIds;
  }

  get namesById(): ReadonlyMap<number, string> {
    return this.#namesById;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  replace(accountIds: Iterable<number>): void {
    this.#blockedIds = new Set(accountIds);
    this.#announce();
  }

  block(accountId: number): void {
    this.replace([...this.#blockedIds, accountId]);
  }

  unblock(accountId: number): void {
    this.replace(this.#blockedIds.difference(new Set([accountId])));
  }

  awaitName(accountId: number): void {
    this.#awaitedIds.add(accountId);
  }

  takeAwaitedName({ id, name }: NamedPlayer): boolean {
    if (!this.#awaitedIds.delete(id)) return false;
    this.#namesById = new Map(this.#namesById).set(id, name);
    this.#announce();
    return true;
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
