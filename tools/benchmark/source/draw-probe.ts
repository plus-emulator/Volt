import type { RoomCanvas } from '@volt/hotel/room-canvas.ts';
import { RoomRenderer } from '@volt/webgl';
import { readHeapBytes } from './read-heap-bytes.ts';
import { watchCalls } from './watch-calls.ts';

const DRAW_FUNCTIONS = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'] as const;

export interface FrameWork {
  readonly frameMilliseconds: number;
  readonly scriptMilliseconds: number;
  readonly sceneMilliseconds: number;
  readonly drawingMilliseconds: number;
  readonly uploadedPixels: number;
  readonly madeTextureCount: number;
}

export interface DrawCosts {
  readonly drawnFrameCount: number;
  readonly scriptMilliseconds: number;
  readonly mostDrawCalls: number;
  readonly mostTextureBytes: number;
  readonly longestFrame: FrameWork | undefined;
  readonly grownHeapBytes: number;
}

type Sums<Facts> = { -readonly [Name in keyof Facts]: Facts[Name] };

const NO_WORK: FrameWork = {
  frameMilliseconds: 0,
  scriptMilliseconds: 0,
  sceneMilliseconds: 0,
  drawingMilliseconds: 0,
  uploadedPixels: 0,
  madeTextureCount: 0,
};

const readNumber = (value: unknown): number => (typeof value === 'number' ? value : 0);

export class DrawProbe {
  #drawCallCount = 0;
  #textureBytes = 0;
  #frameDrawCalls = 0;
  #lastDrawAt = 0;
  #frameStartedAt: number | undefined;
  #heapBytes = 0;
  readonly #frameWork: Sums<FrameWork> = { ...NO_WORK };
  #costs = this.#startCosts();

  constructor() {
    for (const name of DRAW_FUNCTIONS) {
      watchCalls(WebGL2RenderingContext.prototype, name, () => {
        this.#drawCallCount += 1;
      });
    }
    watchCalls(WebGL2RenderingContext.prototype, 'texSubImage3D', (_context, [, , , , , width, height, depth]) => {
      this.#frameWork.uploadedPixels += readNumber(width) * readNumber(height) * readNumber(depth);
    });
    watchCalls(WebGL2RenderingContext.prototype, 'texStorage3D', () => {
      this.#frameWork.madeTextureCount += 1;
    });
    watchCalls(RoomRenderer.prototype, 'draw', (renderer, _input, drawingMilliseconds) => {
      if (renderer instanceof RoomRenderer) this.#textureBytes = renderer.textureBytes;
      this.#frameWork.drawingMilliseconds += drawingMilliseconds;
    });
    this.#watchFrames();
  }

  get costs(): DrawCosts {
    return this.#costs;
  }

  get lastDrawAt(): number {
    return this.#lastDrawAt;
  }

  watchScene(scene: RoomCanvas['scene']): void {
    watchCalls(scene, 'update', (_scene, _input, sceneMilliseconds) => {
      this.#frameWork.sceneMilliseconds += sceneMilliseconds;
    });
  }

  restart(): void {
    this.#costs = this.#startCosts();
  }

  measure(work: () => void): void {
    const startedAt = performance.now();
    const previousCount = this.#drawCallCount;
    work();
    const endedAt = performance.now();
    const drawCalls = this.#drawCallCount - previousCount;
    const costs = this.#costs;
    if (drawCalls > 0) {
      this.#frameDrawCalls = drawCalls;
      this.#lastDrawAt = endedAt;
      costs.drawnFrameCount += 1;
    }
    this.#frameWork.scriptMilliseconds += endedAt - startedAt;
    costs.scriptMilliseconds += endedAt - startedAt;
    costs.mostDrawCalls = Math.max(costs.mostDrawCalls, drawCalls);
    costs.mostTextureBytes = Math.max(costs.mostTextureBytes, this.#textureBytes);
  }

  #startFrame(now: number): void {
    if (this.#frameStartedAt !== undefined) this.#compareFrame(now - this.#frameStartedAt);
    this.#frameStartedAt = now;
    Object.assign(this.#frameWork, NO_WORK);
    this.#followHeap();
  }

  #compareFrame(frameMilliseconds: number): void {
    const { longestFrame } = this.#costs;
    if (longestFrame && frameMilliseconds <= longestFrame.frameMilliseconds) return;
    this.#costs.longestFrame = { ...this.#frameWork, frameMilliseconds };
  }

  #followHeap(): void {
    const heapBytes = readHeapBytes() ?? 0;
    this.#costs.grownHeapBytes += Math.max(0, heapBytes - this.#heapBytes);
    this.#heapBytes = heapBytes;
  }

  #startCosts(): Sums<DrawCosts> {
    return {
      drawnFrameCount: 0,
      scriptMilliseconds: 0,
      mostDrawCalls: this.#frameDrawCalls,
      mostTextureBytes: this.#textureBytes,
      longestFrame: undefined,
      grownHeapBytes: 0,
    };
  }

  #watchFrames(): void {
    const request = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (onFrame) =>
      request((now) => {
        if (now !== this.#frameStartedAt) this.#startFrame(now);
        this.measure(() => onFrame(now));
      });
  }
}
