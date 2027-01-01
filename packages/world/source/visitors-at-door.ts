import { Subscribable } from './subscribable.ts';

const MOST_VISITORS_AT_DOOR = 50;

export class VisitorsAtDoor extends Subscribable {
  #names: readonly string[] = [];

  get names(): readonly string[] {
    return this.#names;
  }

  add(playerName: string): void {
    if (this.#names.length >= MOST_VISITORS_AT_DOOR || this.#names.includes(playerName)) return;
    this.#change([...this.#names, playerName]);
  }

  forget(playerName: string): void {
    this.#change(this.#names.filter((name) => name !== playerName));
  }

  clear(): void {
    this.#change([]);
  }

  #change(names: readonly string[]): void {
    if (names.length === this.#names.length) return;
    this.#names = names;
    this.announce();
  }
}
