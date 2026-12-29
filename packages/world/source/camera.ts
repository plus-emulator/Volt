import type { Price } from './purse.ts';
import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export interface Viewpoint {
  readonly width: number;
  readonly height: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly x: number;
  readonly y: number;
}

export interface CameraPrices {
  readonly poster: Price;
  readonly publishing: Price;
}

export interface CameraPhoto {
  readonly id: string;
  readonly path: string;
}

export interface PrintOrder {
  readonly shotId: string;
  readonly effects: readonly { readonly name: string; readonly strength: number }[];
  readonly isZoomed: boolean;
}

export type PhotoRequest = 'shot' | 'print' | 'roomPicture';

export interface PhotoReply {
  readonly requestId: string;
  readonly shotId: string;
  readonly print: CameraPhoto | undefined;
}

export type CameraChange =
  | { readonly kind: 'described' }
  | { readonly kind: 'refused'; readonly request: PhotoRequest; readonly isLimitReached: boolean }
  | { readonly kind: 'roomPictureSaved' }
  | { readonly kind: 'posterBought' }
  | { readonly kind: 'posterRefused' }
  | { readonly kind: 'published' }
  | { readonly kind: 'publishingRefused'; readonly secondsToWait: number };

export const PHOTO_SIZE = 320;
export const ROOM_PICTURE_SIZE = 110;
export const MOST_SHOTS = 5;

export class Camera extends Subscribable<[CameraChange]> {
  #prices: CameraPrices | undefined;
  #shots: readonly CameraPhoto[] = [];
  #print: CameraPhoto | undefined;
  #isBlocked = false;
  #awaited: { readonly request: PhotoRequest; readonly id: string } | undefined;

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind === 'cleared') this.#empty();
    });
  }

  get prices(): CameraPrices | undefined {
    return this.#prices;
  }

  get shots(): readonly CameraPhoto[] {
    return this.#shots;
  }

  get print(): CameraPhoto | undefined {
    return this.#print;
  }

  get isBlocked(): boolean {
    return this.#isBlocked;
  }

  get awaitedRequest(): PhotoRequest | undefined {
    return this.#awaited?.request;
  }

  describePrices(prices: CameraPrices): void {
    this.#prices = prices;
    this.announce({ kind: 'described' });
  }

  block(isBlocked: boolean): void {
    this.#isBlocked = isBlocked;
    this.announce({ kind: 'described' });
  }

  awaitReply(request: PhotoRequest, id: string): void {
    this.#awaited = { request, id };
    this.announce({ kind: 'described' });
  }

  stopAwaiting(id: string): void {
    if (this.#awaited?.id === id) this.refuse();
  }

  receive({ print, requestId, shotId }: PhotoReply): void {
    if (!this.#awaited || (requestId !== '' && requestId !== this.#awaited.id)) return;
    if (!print) {
      this.refuse();
      return;
    }
    const { request } = this.#awaited;
    this.#awaited = undefined;
    if (request === 'print') this.#print = print;
    else this.#shots = [...this.#shots, { id: shotId, path: print.path }];
    this.announce({ kind: 'described' });
  }

  saveRoomPicture(): void {
    this.#awaited = undefined;
    this.announce({ kind: 'roomPictureSaved' });
  }

  refuse(isLimitReached = false): void {
    if (!this.#awaited) return;
    const { request } = this.#awaited;
    this.#awaited = undefined;
    this.announce({ kind: 'refused', request, isLimitReached });
  }

  discardShot(shotId: string): void {
    this.#shots = this.#shots.filter(({ id }) => id !== shotId);
    this.announce({ kind: 'described' });
  }

  readonly putPrintAway = (): void => {
    this.#print = undefined;
    this.announce({ kind: 'described' });
  };

  confirmPoster(): void {
    this.announce({ kind: 'posterBought' });
  }

  refusePoster(): void {
    this.announce({ kind: 'posterRefused' });
  }

  answerPublishing(isPublished: boolean, secondsToWait: number): void {
    this.announce(isPublished ? { kind: 'published' } : { kind: 'publishingRefused', secondsToWait });
  }

  #empty(): void {
    this.#shots = [];
    this.#print = undefined;
    this.#awaited = undefined;
    this.#isBlocked = false;
    this.announce({ kind: 'described' });
  }
}
