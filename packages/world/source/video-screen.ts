import { hasLostFurniture } from './furniture-loss.ts';
import type { Room } from './room.ts';

export interface Video {
  readonly id: string;
  readonly title: string;
}

export interface RunningVideo {
  readonly id: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
}

export class VideoScreen {
  #furnitureId: number | undefined;
  #videos: readonly Video[] = [];
  #running: RunningVideo | undefined;
  readonly #listeners = new Set<() => void>();

  constructor(room: Room) {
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

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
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
    this.#announce();
  }

  run(furnitureId: number, video: RunningVideo): void {
    if (furnitureId !== this.#furnitureId) return;
    this.#running = video;
    this.#announce();
  }

  #replace(furnitureId: number | undefined): void {
    this.#furnitureId = furnitureId;
    this.#videos = [];
    this.#running = undefined;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
