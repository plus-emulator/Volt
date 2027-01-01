import { type HolderReference, Subscribable } from '@volt/world';
import type { HighlightLook } from './sprite.ts';

interface Highlight {
  readonly holders: readonly HolderReference[];
  readonly look: HighlightLook;
}

type Looks = ReadonlySet<HighlightLook>;

const startLooks = (): Record<HolderReference['kind'], Map<number, Set<HighlightLook>>> => ({
  floor: new Map(),
  wall: new Map(),
  avatar: new Map(),
});

export class Highlights extends Subscribable {
  readonly #highlights = new Set<Highlight>();
  #looks = startLooks();

  readonly show = (holders: readonly HolderReference[], look: HighlightLook): (() => void) => {
    if (holders.length === 0) return () => undefined;
    const highlight = { holders, look };
    this.#highlights.add(highlight);
    this.#chooseLooks();
    return () => {
      if (this.#highlights.delete(highlight)) this.#chooseLooks();
    };
  };

  find({ id, kind }: HolderReference): Looks | undefined {
    return this.#looks[kind].get(id);
  }

  #chooseLooks(): void {
    this.#looks = startLooks();
    for (const { holders, look } of this.#highlights) {
      for (const { id, kind } of holders) {
        const looks = this.#looks[kind].get(id) ?? new Set();
        this.#looks[kind].set(id, looks.add(look));
      }
    }
    this.announce();
  }
}
