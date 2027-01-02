import { Subscribable } from './subscribable.ts';

export type GuideRequest =
  | { readonly kind: 'botMenu'; readonly roomIndex: number }
  | { readonly kind: 'landmark'; readonly name: string }
  | { readonly kind: 'link'; readonly link: string };

export class Guidance extends Subscribable<[GuideRequest]> {
  request(request: GuideRequest): void {
    this.announce(request);
  }
}
