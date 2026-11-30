import { createWiredFxBitmap, WiredFxBitmap } from './WiredFxAssets';
import { WiredBarScalar } from './WiredBarScalar';
import { WiredFxAnimatedPaintColor, WiredFxFrame, WiredFxPaintSource, WiredFxRenderer, WiredFxRendererContext } from './WiredFxRenderer';

const FILL_COLOR_TRANSITION_MS = 300;

/** Port of AIR BarVariableFxRendererBase: animated progress and fill colour, redrawn only when a pixel changes. */
export abstract class WiredFxBarRendererBase implements WiredFxRenderer {
    readonly frame = new WiredFxFrame();
    private readonly fillColor = new WiredFxAnimatedPaintColor(FILL_COLOR_TRANSITION_MS);
    private readonly progress = new WiredBarScalar(0.00001, 0.003, 0.0001, 0.000008);
    private initialized = false;
    private lastRenderedFillRgb = -1;
    private lastRenderedPixelWidth = -1;

    protected constructor(private ctx: WiredFxRendererContext) {}

    updateData(context: WiredFxRendererContext, now: number): void {
        this.ctx = context;

        if (!this.initialized || context.status.isInitialize) {
            this.progress.snap(context.progress, now);
            this.fillColor.snapTo(this.fillColorSource(), now);
            this.initialized = true;

            return;
        }

        this.progress.setTarget(context.progress, now);
        this.fillColor.setTarget(this.fillColorSource(), now);
    }

    needsUpdate(now: number): boolean {
        return this.hasRenderChange(now) || this.progress.needsUpdate(this.progressPixelWidth) || this.fillColor.needsUpdate();
    }

    update(now: number): boolean {
        this.progress.update(now);
        this.fillColor.update(this.fillColorSource(), now);

        if (!this.hasRenderChange(now)) return false;

        this.ensureFrameBitmap();
        this.renderFrame(now);
        this.lastRenderedFillRgb = this.fillColor.value;
        this.lastRenderedPixelWidth = this.calculateFilledPixelWidth();
        this.didRenderFrame(now);
        this.frame.updateId++;

        return true;
    }

    protected get context(): WiredFxRendererContext {
        return this.ctx;
    }

    protected get displayedFillArgb(): number {
        return this.fillColor.argb;
    }

    protected get displayedFillRgb(): number {
        return this.fillColor.value;
    }

    protected get displayedProgress(): number {
        return this.progress.value;
    }

    protected get mutableFrame(): WiredFxFrame {
        return this.frame;
    }

    protected abstract get frameWidth(): number;
    protected abstract get frameHeight(): number;
    protected abstract get progressPixelWidth(): number;

    protected calculateFilledPixelWidth(): number {
        return Math.max(0, Math.min(this.progressPixelWidth, Math.trunc(this.displayedProgress * this.progressPixelWidth)));
    }

    protected createFrameBitmap(width: number, height: number): WiredFxBitmap {
        return createWiredFxBitmap(width, height);
    }

    protected abstract renderFrame(now: number): void;

    protected hasRendererSpecificRenderChange(_now: number): boolean {
        return false;
    }

    protected didRenderFrame(_now: number): void {}

    private hasRenderChange(now: number): boolean {
        const filled = this.calculateFilledPixelWidth();

        if (!this.frame.bitmapData || this.frame.width !== this.frameWidth || this.frame.height !== this.frameHeight || filled !== this.lastRenderedPixelWidth) return true;

        return (this.fillColor.value !== this.lastRenderedFillRgb && (filled > 0 || this.lastRenderedPixelWidth > 0)) || this.hasRendererSpecificRenderChange(now);
    }

    private ensureFrameBitmap(): void {
        if (this.frame.bitmapData && this.frame.width === this.frameWidth && this.frame.height === this.frameHeight) return;

        const bitmap = this.createFrameBitmap(this.frameWidth, this.frameHeight);

        this.frame.bitmapData = bitmap;
        this.frame.width = bitmap.width;
        this.frame.height = bitmap.height;
        this.lastRenderedFillRgb = -1;
        this.lastRenderedPixelWidth = -1;
    }

    private fillColorSource(): WiredFxPaintSource {
        return { color: this.ctx.config.color, extra: this.ctx.config.extra, progress: this.displayedProgress, statusExtra: this.ctx.status.extra };
    }
}
