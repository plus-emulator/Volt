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

const readNumber = (value: unknown): number => (typeof value === 'number' ? value : 0);

const startFrameWork = (): FrameWork => ({
  frameMilliseconds: 0,
  scriptMilliseconds: 0,
  sceneMilliseconds: 0,
  drawingMilliseconds: 0,
  uploadedPixels: 0,
  madeTextureCount: 0,
});

export class DrawProbe {
  #drawCallCount = 0;
  #textureBytes = 0;
  #frameDrawCalls = 0;
  #lastDrawAt = 0;
  #frameStartedAt: number | undefined;
  #heapBytes = 0;
  #frameWork = startFrameWork();
  #costs: DrawCosts = this.#forgetCosts();

  constructor() {
    for (const name of DRAW_FUNCTIONS) {
      watchCalls(WebGL2RenderingContext.prototype, name, () => {
        this.#drawCallCount += 1;
      });
    }
    watchCalls(WebGL2RenderingContext.prototype, 'texSubImage3D', (_context, [, , , , , width, height, depth]) => {
      this.#addWork({ uploadedPixels: readNumber(width) * readNumber(height) * readNumber(depth) });
    });
    watchCalls(WebGL2RenderingContext.prototype, 'texStorage3D', () => this.#addWork({ madeTextureCount: 1 }));
    watchCalls(RoomRenderer.prototype, 'draw', (renderer, _input, drawingMilliseconds) => {
      if (renderer instanceof RoomRenderer) this.#textureBytes = renderer.textureBytes;
      this.#addWork({ drawingMilliseconds });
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
    watchCalls(scene, 'update', (_scene, _input, sceneMilliseconds) => this.#addWork({ sceneMilliseconds }));
  }

  restart(): void {
    this.#costs = this.#forgetCosts();
  }

  measure(work: () => void): void {
    const startedAt = performance.now();
    const previousCount = this.#drawCallCount;
    work();
    const endedAt = performance.now();
    const drawCalls = this.#drawCallCount - previousCount;
    const hasDrawn = drawCalls > 0;
    if (hasDrawn) {
      this.#frameDrawCalls = drawCalls;
      this.#lastDrawAt = endedAt;
    }
    this.#addWork({ scriptMilliseconds: endedAt - startedAt });
    const { drawnFrameCount, mostDrawCalls, mostTextureBytes, scriptMilliseconds } = this.#costs;
    this.#costs = {
      ...this.#costs,
      drawnFrameCount: drawnFrameCount + Number(hasDrawn),
      scriptMilliseconds: scriptMilliseconds + endedAt - startedAt,
      mostDrawCalls: Math.max(mostDrawCalls, drawCalls),
      mostTextureBytes: Math.max(mostTextureBytes, this.#textureBytes),
    };
  }

  #addWork(work: Partial<FrameWork>): void {
    const sum = this.#frameWork;
    this.#frameWork = {
      ...sum,
      scriptMilliseconds: sum.scriptMilliseconds + (work.scriptMilliseconds ?? 0),
      sceneMilliseconds: sum.sceneMilliseconds + (work.sceneMilliseconds ?? 0),
      drawingMilliseconds: sum.drawingMilliseconds + (work.drawingMilliseconds ?? 0),
      uploadedPixels: sum.uploadedPixels + (work.uploadedPixels ?? 0),
      madeTextureCount: sum.madeTextureCount + (work.madeTextureCount ?? 0),
    };
  }

  #startFrame(now: number): void {
    if (this.#frameStartedAt !== undefined) {
      const finished = { ...this.#frameWork, frameMilliseconds: now - this.#frameStartedAt };
      const { longestFrame } = this.#costs;
      if (!longestFrame || finished.frameMilliseconds > longestFrame.frameMilliseconds) {
        this.#costs = { ...this.#costs, longestFrame: finished };
      }
    }
    this.#frameStartedAt = now;
    this.#frameWork = startFrameWork();
    this.#followHeap();
  }

  #followHeap(): void {
    const heapBytes = readHeapBytes() ?? 0;
    const grownHeapBytes = this.#costs.grownHeapBytes + Math.max(0, heapBytes - this.#heapBytes);
    this.#costs = { ...this.#costs, grownHeapBytes };
    this.#heapBytes = heapBytes;
  }

  #forgetCosts(): DrawCosts {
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
