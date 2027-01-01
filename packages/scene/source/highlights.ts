import { type HolderReference, Subscribable } from '@volt/world';
import type { HighlightLook } from './sprite.ts';

export interface Highlight {
  readonly holders: readonly HolderReference[];
  readonly look: HighlightLook;
}

export class Highlights extends Subscribable {
  readonly #shown = new Set<Highlight>();

  get shown(): ReadonlySet<Highlight> {
    return this.#shown;
  }

  readonly show = (holders: readonly HolderReference[], look: HighlightLook): (() => void) => {
    if (holders.length === 0) return () => undefined;
    const highlight = { holders, look };
    this.#shown.add(highlight);
    this.announce();
    return () => {
      if (this.#shown.delete(highlight)) this.announce();
    };
  };
}
