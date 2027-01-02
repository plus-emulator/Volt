import type { Point } from '@volt/scene';

interface Size {
  readonly width: number;
  readonly height: number;
}

const snapToScreen = (cssPixels: number): number => Math.round(cssPixels * devicePixelRatio) / devicePixelRatio;

export class CanvasPlace {
  readonly #canvas: HTMLCanvasElement;
  readonly #observer: ResizeObserver;
  #corner: Point = { x: 0, y: 0 };
  #containerSize: Size = { width: 0, height: 0 };

  constructor(canvas: HTMLCanvasElement, onResize: () => void) {
    this.#canvas = canvas;
    this.#observer = new ResizeObserver(() => {
      this.#measure();
      onResize();
    });
    canvas.addEventListener('pointerenter', () => this.#measure());
  }

  get containerSize(): Size {
    return this.#containerSize;
  }

  attachTo(container: Element): void {
    container.prepend(this.#canvas);
    this.#measure();
    this.#observer.observe(container);
  }

  leave(): void {
    this.#observer.disconnect();
    this.#canvas.remove();
  }

  findSpot({ clientX, clientY }: Pick<MouseEvent, 'clientX' | 'clientY'>): Point {
    return { x: clientX - this.#corner.x, y: clientY - this.#corner.y };
  }

  findPixel(corner: Point, pixelSize: number): Point {
    const { x, y } = this.findSpot({ clientX: corner.x, clientY: corner.y });
    return { x: Math.round(snapToScreen(x) / pixelSize), y: Math.round(snapToScreen(y) / pixelSize) };
  }

  #measure(): void {
    const { clientHeight = 0, clientWidth = 0 } = this.#canvas.parentElement ?? {};
    const { left, top } = this.#canvas.getBoundingClientRect();
    this.#containerSize = { width: clientWidth, height: clientHeight };
    this.#corner = { x: left, y: top };
  }
}
