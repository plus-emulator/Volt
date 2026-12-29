import { RoomRenderer } from '@volt/webgl';
import { watchCalls } from './watch-calls.ts';

const DRAW_FUNCTIONS = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'] as const;

export interface DrawCosts {
  readonly drawnFrameCount: number;
  readonly scriptMilliseconds: number;
  readonly mostDrawCalls: number;
  readonly mostTextureBytes: number;
}

export class DrawProbe {
  #drawCallCount = 0;
  #textureBytes = 0;
  #frameDrawCalls = 0;
  #lastDrawAt = 0;
  #costs: DrawCosts = this.#forgetCosts();

  constructor() {
    for (const name of DRAW_FUNCTIONS) {
      watchCalls(WebGL2RenderingContext.prototype, name, () => {
        this.#drawCallCount += 1;
      });
    }
    watchCalls(RoomRenderer.prototype, 'draw', (renderer) => {
      if (renderer instanceof RoomRenderer) this.#textureBytes = renderer.textureBytes;
    });
    this.#watchFrames();
  }

  get costs(): DrawCosts {
    return this.#costs;
  }

  get lastDrawAt(): number {
    return this.#lastDrawAt;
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
    const { drawnFrameCount, mostDrawCalls, mostTextureBytes, scriptMilliseconds } = this.#costs;
    this.#costs = {
      drawnFrameCount: drawnFrameCount + Number(hasDrawn),
      scriptMilliseconds: scriptMilliseconds + endedAt - startedAt,
      mostDrawCalls: Math.max(mostDrawCalls, drawCalls),
      mostTextureBytes: Math.max(mostTextureBytes, this.#textureBytes),
    };
  }

  #forgetCosts(): DrawCosts {
    return {
      drawnFrameCount: 0,
      scriptMilliseconds: 0,
      mostDrawCalls: this.#frameDrawCalls,
      mostTextureBytes: this.#textureBytes,
    };
  }

  #watchFrames(): void {
    const request = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (onFrame) =>
      request((now) => {
        this.measure(() => onFrame(now));
      });
  }
}
