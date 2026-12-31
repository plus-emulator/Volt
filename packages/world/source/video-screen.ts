import { hasLostFurniture } from './furniture-loss.ts';
import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export interface Video {
  readonly id: string;
  readonly title: string;
  readonly text: string;
}

export type SkipDirection = 'previous' | 'next';

export interface RunningVideo {
  readonly id: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
}

export class VideoScreen extends Subscribable {
  #furnitureId: number | undefined;
  #videos: readonly Video[] = [];
  #running: RunningVideo | undefined;

  constructor(room: Room) {
    super();
    room.subscribe((change) => {
      if (hasLostFurniture(room, change, this.#furnitureId)) this.close();
    });
  }

  get furnitureId(): number | undefined {
    return this.#furnitureId;
  }

  get videos(): readonly Video[] {
    return this.#videos;
  }

  get running(): RunningVideo | undefined {
    return this.#running;
  }

  open(furnitureId: number): void {
    this.#replace(furnitureId);
  }

  readonly close = (): void => {
    if (this.#furnitureId !== undefined) this.#replace(undefined);
  };

  listVideos(furnitureId: number, videos: readonly Video[]): void {
    if (furnitureId !== this.#furnitureId) return;
    this.#videos = videos;
    this.announce();
  }

  run(furnitureId: number, video: RunningVideo): void {
    if (furnitureId !== this.#furnitureId) return;
    this.#running = video;
    this.announce();
  }

  #replace(furnitureId: number | undefined): void {
    this.#furnitureId = furnitureId;
    this.#videos = [];
    this.#running = undefined;
    this.announce();
  }
}
