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
  #askedFurnitureId = 0;
  #videos: readonly Video[] = [];
  #running: RunningVideo | undefined;

  get videos(): readonly Video[] {
    return this.#videos;
  }

  get running(): RunningVideo | undefined {
    return this.#running;
  }

  askAbout(furnitureId: number): void {
    this.#askedFurnitureId = furnitureId;
    this.#videos = [];
    this.#running = undefined;
    this.announce();
  }

  listVideos(furnitureId: number, videos: readonly Video[]): void {
    if (furnitureId !== this.#askedFurnitureId) return;
    this.#videos = videos;
    this.announce();
  }

  run(furnitureId: number, video: RunningVideo): void {
    if (furnitureId !== this.#askedFurnitureId) return;
    this.#running = video;
    this.announce();
  }
}
