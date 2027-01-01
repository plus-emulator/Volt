import type { NamedPlayer } from './ownership.ts';
import { Subscribable } from './subscribable.ts';

export class BlockList extends Subscribable {
  #blockedIds: ReadonlySet<number> = new Set();
  #namesById: ReadonlyMap<number, string> = new Map();
  readonly #awaitedIds = new Set<number>();

  get blockedIds(): ReadonlySet<number> {
    return this.#blockedIds;
  }

  get namesById(): ReadonlyMap<number, string> {
    return this.#namesById;
  }

  replace(accountIds: Iterable<number>): void {
    this.#blockedIds = new Set(accountIds);
    this.announce();
  }

  block(accountId: number): void {
    this.replace([...this.#blockedIds, accountId]);
  }

  unblock(accountId: number): void {
    const remainingNames = new Map(this.#namesById);
    remainingNames.delete(accountId);
    this.#namesById = remainingNames;
    this.replace(this.#blockedIds.difference(new Set([accountId])));
  }

  awaitName(accountId: number): boolean {
    if (this.#awaitedIds.has(accountId)) return false;
    this.#awaitedIds.add(accountId);
    return true;
  }

  takeAwaitedName({ id, name }: NamedPlayer): boolean {
    if (!this.#awaitedIds.delete(id)) return false;
    this.#namesById = new Map(this.#namesById).set(id, name);
    this.announce();
    return true;
  }
}
