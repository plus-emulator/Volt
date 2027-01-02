import type { Point } from '@volt/scene';
import type { CanvasPlace } from './canvas-place.ts';

export interface CopyScale {
  readonly pixelSize: number;
  readonly zoom: number;
}

export class FramedCopy {
  readonly #target: HTMLCanvasElement;
  readonly #context: CanvasRenderingContext2D | null;
  readonly #findOffset: () => Point;
  #cornerAtRest: Point | undefined;

  constructor(target: HTMLCanvasElement, findOffset: () => Point) {
    this.#target = target;
    this.#context = target.getContext('2d');
    this.#findOffset = findOffset;
  }

  forgetCorner(): void {
    this.#cornerAtRest = undefined;
  }

  drawFrom(source: HTMLCanvasElement, place: CanvasPlace, { pixelSize, zoom }: CopyScale): void {
    const context = this.#context;
    if (!context) return;
    const offset = this.#findOffset();
    const rest = (this.#cornerAtRest ??= this.#fitTo(source, offset));
    const { x, y } = place.findPixel({ x: rest.x + offset.x, y: rest.y + offset.y }, pixelSize);
    context.fillRect(0, 0, this.#target.width, this.#target.height);
    context.imageSmoothingEnabled = zoom !== 1;
    context.drawImage(source, -x, -y, source.width / zoom, source.height / zoom);
  }

  #fitTo(source: HTMLCanvasElement, { x, y }: Point): Point {
    this.#target.dataset['zoom'] = source.dataset['zoom'] ?? 'in';
    const { left, top } = this.#target.getBoundingClientRect();
    return { x: left - x, y: top - y };
  }
}
