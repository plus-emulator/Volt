import type { SoundOwner } from './sound-owner.ts';
import { Subscribable } from './subscribable.ts';

export type SoundCue =
  | { readonly kind: 'hotelSound'; readonly name: string; readonly owner?: SoundOwner }
  | { readonly kind: 'file'; readonly url: string; readonly owner: SoundOwner }
  | {
      readonly kind: 'sample';
      readonly channel: 'furniture' | 'wired';
      readonly sampleId: number;
      readonly speed: number;
    };

export class SoundCues extends Subscribable<[SoundCue]> {
  give(cue: SoundCue): void {
    this.announce(cue);
  }
}
