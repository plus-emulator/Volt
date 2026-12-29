import type { SoundOwner } from './sound-owner.ts';

export type SoundCue =
  | { readonly kind: 'hotelSound'; readonly name: string; readonly owner?: SoundOwner }
  | { readonly kind: 'file'; readonly url: string; readonly owner: SoundOwner }
  | {
      readonly kind: 'sample';
      readonly channel: 'furniture' | 'wired';
      readonly sampleId: number;
      readonly speed: number;
    };

export class SoundCues {
  readonly #listeners = new Set<(cue: SoundCue) => void>();

  subscribe(listener: (cue: SoundCue) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  give(cue: SoundCue): void {
    for (const listener of this.#listeners) listener(cue);
  }
}
