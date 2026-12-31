import { type Layer, type LayerSize, paintLayer, tintWith } from './layers.ts';

type Paint = (context: CanvasRenderingContext2D) => void;

export class LayerShelf {
  readonly #canvases = new Map<string, HTMLCanvasElement>();
  readonly #looks = new Map<string, string>();

  repaint(name: string, size: LayerSize, paint: Paint): HTMLCanvasElement {
    const canvas = this.#canvases.get(name) ?? document.createElement('canvas');
    this.#canvases.set(name, canvas);
    paintLayer(canvas, size, paint);
    return canvas;
  }

  keep(name: string, look: string, { paint, size }: { readonly size: LayerSize; readonly paint: Paint }): Layer {
    const kept = this.#canvases.get(name);
    if (kept && this.#looks.get(name) === look) return kept;
    this.#looks.set(name, look);
    return this.repaint(name, size, paint);
  }

  tint(name: string, layer: Layer, color: string): Layer {
    return this.keep(`tinted ${name}`, color, { size: layer, paint: tintWith(layer, color) });
  }

  clear(): void {
    this.#canvases.clear();
    this.#looks.clear();
  }
}
