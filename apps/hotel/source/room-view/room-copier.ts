import type { RoomCopy } from '@volt/interface';
import type { Point } from '@volt/scene';
import type { RoomRenderer } from '@volt/webgl';
import type { CanvasPlace } from './canvas-place.ts';
import { FramedCopy } from './framed-copy.ts';

interface CopierParts {
  readonly source: HTMLCanvasElement;
  readonly place: CanvasPlace;
  readonly renderer: RoomRenderer;
  readonly request: () => void;
}

export class RoomCopier {
  readonly #parts: CopierParts;
  #copy: FramedCopy | undefined;

  constructor(parts: CopierParts) {
    this.#parts = parts;
  }

  start(target: HTMLCanvasElement, findOffset: () => Point): RoomCopy {
    const { request } = this.#parts;
    const copy = new FramedCopy(target, findOffset);
    this.#copy = copy;
    request();
    return {
      drawAgain: request,
      measureAgain: () => {
        copy.forgetCorner();
        request();
      },
      stop: () => {
        if (this.#copy === copy) this.#copy = undefined;
      },
    };
  }

  prepare(): void {
    if (this.#copy) this.#parts.renderer.forgetShift();
  }

  finish(pixelSize: number, zoom: number): void {
    this.#copy?.drawFrom(this.#parts.source, this.#parts.place, { pixelSize, zoom });
  }
}
