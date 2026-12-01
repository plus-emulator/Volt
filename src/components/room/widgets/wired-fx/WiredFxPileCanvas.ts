import { IRoomObjectVariableFxPile } from '@volt/renderer';
import { wiredFxCanvasDraws } from './WiredFxCanvasDraws';

export interface IWiredFxPileLayer {
    source: HTMLCanvasElement;
    left: number;
    top: number;
    alpha: number;
}

/** Composes one pile of fx canvases into a single canvas for the room renderer; its anchor is the pile's bottom center. */
export class WiredFxPileCanvas {
    private readonly canvas = document.createElement('canvas');
    private signature = '';
    private pile: IRoomObjectVariableFxPile | null = null;
    private version = 0;

    /** The same pile object while nothing changed; null when nothing is drawn. */
    compose(layers: readonly IWiredFxPileLayer[]): IRoomObjectVariableFxPile | null {
        const drawn = layers.filter((layer) => layer.alpha > 0 && layer.source.width > 0 && layer.source.height > 0);

        if (!drawn.length) {
            this.signature = '';
            this.pile = null;
            return null;
        }

        const signature = drawn.map((layer) => `${layer.left},${layer.top},${layer.alpha},${layer.source.width},${layer.source.height},${wiredFxCanvasDraws(layer.source)}`).join('|');

        if (this.pile && signature === this.signature) return this.pile;

        let left = Infinity;
        let top = Infinity;
        let right = -Infinity;
        let bottom = -Infinity;

        for (const layer of drawn) {
            left = Math.min(left, layer.left);
            top = Math.min(top, layer.top);
            right = Math.max(right, layer.left + layer.source.width);
            bottom = Math.max(bottom, layer.top + layer.source.height);
        }

        const width = right - left;
        const height = bottom - top;

        if (this.canvas.width !== width || this.canvas.height !== height) {
            this.canvas.width = width;
            this.canvas.height = height;
        }

        const context = this.canvas.getContext('2d');

        context.clearRect(0, 0, width, height);
        context.imageSmoothingEnabled = false;

        for (const layer of drawn) {
            context.globalAlpha = layer.alpha / 255;
            context.drawImage(layer.source, layer.left - left, layer.top - top);
        }

        context.globalAlpha = 1;
        this.signature = signature;
        this.version++;
        this.pile = { canvas: this.canvas, anchorX: -left, anchorY: -top, version: this.version };

        return this.pile;
    }
}
