import { createWiredFxBitmap, WiredFxBitmap } from './WiredFxAssets';

/** Flash BitmapData blend modes the Variable FX renderers use. */
export type WiredFxBlendMode = 'normal' | 'multiply' | 'add';

export interface WiredFxClipRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

/** flash.geom.ColorTransform. */
export interface WiredFxColorTransform {
    redMultiplier: number;
    greenMultiplier: number;
    blueMultiplier: number;
    alphaMultiplier: number;
    redOffset?: number;
    greenOffset?: number;
    blueOffset?: number;
    alphaOffset?: number;
}

interface Bounds {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

const COMPOSITE: Record<WiredFxBlendMode, GlobalCompositeOperation> = { normal: 'source-over', multiply: 'multiply', add: 'lighter' };

export const wiredFxClipRect = (x: number, y: number, width: number, height: number): WiredFxClipRect => ({ x: Math.trunc(x), y: Math.trunc(y), width: Math.trunc(width), height: Math.trunc(height) });

export const wiredFxColorTransform = (red: number, green: number, blue: number, alpha = 1): WiredFxColorTransform => ({
    redMultiplier: red,
    greenMultiplier: green,
    blueMultiplier: blue,
    alphaMultiplier: alpha
});

const clampOpacity = (opacity: number) => (opacity <= 0 ? 0 : opacity >= 255 ? 255 : opacity);

const context = (bitmap: WiredFxBitmap) => {
    const ctx = bitmap.getContext('2d', { willReadFrequently: true });

    ctx.imageSmoothingEnabled = false;

    return ctx;
};

const transformCache = new WeakMap<WiredFxBitmap, Map<string, WiredFxBitmap>>();

/** The source with a ColorTransform applied to every pixel, cached per source and transform. */
const transformed = (source: WiredFxBitmap, transform: WiredFxColorTransform): WiredFxBitmap => {
    const key = [
        transform.redMultiplier,
        transform.greenMultiplier,
        transform.blueMultiplier,
        transform.alphaMultiplier,
        transform.redOffset ?? 0,
        transform.greenOffset ?? 0,
        transform.blueOffset ?? 0,
        transform.alphaOffset ?? 0
    ].join(',');
    let cache = transformCache.get(source);

    if (!cache) transformCache.set(source, (cache = new Map()));

    const cached = cache.get(key);

    if (cached) return cached;

    const result = createWiredFxBitmap(source.width, source.height);

    if (source.width > 0 && source.height > 0) {
        const pixels = context(source).getImageData(0, 0, source.width, source.height);
        const data = pixels.data;
        const multipliers = [transform.redMultiplier, transform.greenMultiplier, transform.blueMultiplier, transform.alphaMultiplier];
        const offsets = [transform.redOffset ?? 0, transform.greenOffset ?? 0, transform.blueOffset ?? 0, transform.alphaOffset ?? 0];

        for (let index = 0; index < data.length; index += 4) {
            for (let channel = 0; channel < 4; channel++) {
                data[index + channel] = Math.max(0, Math.min(255, Math.floor(data[index + channel] * multipliers[channel] + offsets[channel])));
            }
        }

        context(result).putImageData(pixels, 0, 0);
    }

    if (cache.size >= 64) cache.clear();

    cache.set(key, result);

    return result;
};

/** Port of AIR VariableFxBitmapComposer on a canvas. */
export class WiredFxComposer {
    private readonly ctx: CanvasRenderingContext2D;

    constructor(public readonly bitmapData: WiredFxBitmap) {
        this.ctx = context(bitmapData);
    }

    clear(argb = 0): void {
        this.fillRect(0, 0, this.bitmapData.width, this.bitmapData.height, argb);
    }

    fillRect(x: number, y: number, width: number, height: number, argb: number): void {
        const bounds = this.targetBounds(x, y, width, height);

        if (bounds.left >= bounds.right || bounds.top >= bounds.bottom) return;

        const alpha = (argb >>> 24) & 0xff;

        this.ctx.clearRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);

        if (!alpha) return;

        this.ctx.fillStyle = `rgba(${(argb >>> 16) & 0xff}, ${(argb >>> 8) & 0xff}, ${argb & 0xff}, ${alpha / 255})`;
        this.ctx.fillRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
    }

    drawLayer(source: WiredFxBitmap, x: number, y: number, blendMode: WiredFxBlendMode = 'normal', opacity = 255, clip: WiredFxClipRect | null = null): void {
        this.drawBitmap(source, x, y, blendMode, opacity, clip);
    }

    drawTintedLayer(source: WiredFxBitmap, x: number, y: number, argb: number, blendMode: WiredFxBlendMode = 'normal', opacity = 255, clip: WiredFxClipRect | null = null): void {
        this.draw(source, 1, Math.trunc(x), Math.trunc(y), this.tintTransform(argb, opacity), blendMode, clip);
    }

    drawMaskedLayer(source: WiredFxBitmap, mask: WiredFxBitmap, x: number, y: number, maskX: number, maskY: number, blendMode: WiredFxBlendMode, opacity: number, clip: WiredFxClipRect | null = null): void {
        const bounds = this.targetBounds(x, y, source.width, source.height, clip);
        const sourceX = Math.trunc(x);
        const sourceY = Math.trunc(y);
        const left = Math.max(bounds.left, Math.trunc(maskX));
        const top = Math.max(bounds.top, Math.trunc(maskY));
        const width = Math.min(bounds.right, Math.trunc(maskX) + mask.width) - left;
        const height = Math.min(bounds.bottom, Math.trunc(maskY) + mask.height) - top;

        if (width <= 0 || height <= 0) return;

        const layer = createWiredFxBitmap(width, height);
        const layerCtx = context(layer);

        layerCtx.drawImage(source, sourceX - left, sourceY - top);

        const pixels = layerCtx.getImageData(0, 0, width, height);
        const maskPixels = context(mask).getImageData(left - Math.trunc(maskX), top - Math.trunc(maskY), width, height).data;

        for (let index = 0; index < pixels.data.length; index += 4) pixels.data[index + 3] = Math.floor((pixels.data[index + 3] * maskPixels[index]) / 255);

        layerCtx.putImageData(pixels, 0, 0);
        this.drawBitmap(layer, left, top, blendMode, opacity);
    }

    drawThreeSlice(
        source: WiredFxBitmap,
        leftWidth: number,
        rightWidth: number,
        width: number,
        x: number,
        y: number,
        blendMode: WiredFxBlendMode,
        opacity: number,
        clip: WiredFxClipRect | null = null,
        tintArgb: number | null = null
    ): void {
        const left = Math.max(0, Math.trunc(leftWidth));
        const right = Math.max(0, Math.trunc(rightWidth));
        const total = Math.max(0, Math.trunc(width));
        const middleSource = Math.max(0, source.width - left - right);
        const middle = Math.max(0, total - left - right);
        const transform = tintArgb === null ? this.alphaTransform(opacity) : this.tintTransform(tintArgb, opacity);

        this.drawSourceRegionWithTransform(source, 0, 0, Math.min(left, total), source.height, x, y, blendMode, clip, transform);

        if (middleSource > 0 && middle > 0) this.drawScaledHorizontalRegion(source, left, middleSource, source.height, x + left, y, middle, blendMode, clip, transform);

        const end = Math.min(right, Math.max(0, total - left - middle));

        if (end > 0) this.drawSourceRegionWithTransform(source, source.width - end, 0, end, source.height, x + total - end, y, blendMode, clip, transform);
    }

    drawRepeatedThreeSlice(source: WiredFxBitmap, leftWidth: number, rightWidth: number, width: number, x: number, y: number, blendMode: WiredFxBlendMode, opacity: number, clip: WiredFxClipRect | null = null): void {
        const left = Math.max(0, Math.trunc(leftWidth));
        const right = Math.max(0, Math.trunc(rightWidth));
        const total = Math.max(0, Math.trunc(width));
        const middleSource = Math.max(0, source.width - left - right);
        const middle = Math.max(0, total - left - right);

        this.drawSourceRegion(source, 0, 0, Math.min(left, total), source.height, x, y, blendMode, opacity, clip);

        if (middleSource > 0 && middle > 0) this.drawTiledChunk(source, wiredFxClipRect(left, 0, middleSource, source.height), x + left, y, middle, source.height, blendMode, opacity, clip);

        const end = Math.min(right, Math.max(0, total - left - middle));

        if (end > 0) this.drawSourceRegion(source, source.width - end, 0, end, source.height, x + total - end, y, blendMode, opacity, clip);
    }

    drawTiledChunk(source: WiredFxBitmap, chunk: WiredFxClipRect, x: number, y: number, width: number, height: number, blendMode: WiredFxBlendMode, opacity: number, clip: WiredFxClipRect | null = null): void {
        const chunkWidth = Math.max(0, chunk.width);
        const chunkHeight = Math.max(0, chunk.height);
        const targetX = Math.trunc(x);
        const targetY = Math.trunc(y);
        const bounds = this.targetBounds(targetX, targetY, Math.max(0, Math.trunc(width)), Math.max(0, Math.trunc(height)), clip);

        if (chunkWidth <= 0 || chunkHeight <= 0 || bounds.left >= bounds.right || bounds.top >= bounds.bottom) return;

        const startX = targetX + Math.floor((bounds.left - targetX) / chunkWidth) * chunkWidth;
        const startY = targetY + Math.floor((bounds.top - targetY) / chunkHeight) * chunkHeight;
        const boundsClip = this.boundsToClip(bounds);

        for (let tileY = startY; tileY < bounds.bottom; tileY += chunkHeight) {
            for (let tileX = startX; tileX < bounds.right; tileX += chunkWidth) {
                this.drawSourceRegion(source, chunk.x, chunk.y, chunkWidth, chunkHeight, tileX, tileY, blendMode, opacity, boundsClip);
            }
        }
    }

    drawSourceRegion(
        source: WiredFxBitmap,
        sourceX: number,
        sourceY: number,
        width: number,
        height: number,
        x: number,
        y: number,
        blendMode: WiredFxBlendMode,
        opacity: number,
        clip: WiredFxClipRect | null = null,
        transform: WiredFxColorTransform | null = null
    ): void {
        this.drawSourceRegionWithTransform(source, sourceX, sourceY, width, height, x, y, blendMode, clip, this.withOpacity(transform, opacity));
    }

    private drawBitmap(source: WiredFxBitmap, x: number, y: number, blendMode: WiredFxBlendMode, opacity: number, clip: WiredFxClipRect | null = null): void {
        const alpha = clampOpacity(opacity);

        if (alpha <= 0 || (clip && (clip.width <= 0 || clip.height <= 0))) return;

        this.draw(source, 1, Math.trunc(x), Math.trunc(y), alpha >= 255 ? null : wiredFxColorTransform(1, 1, 1, alpha / 255), blendMode, clip);
    }

    private drawSourceRegionWithTransform(
        source: WiredFxBitmap,
        sourceX: number,
        sourceY: number,
        width: number,
        height: number,
        x: number,
        y: number,
        blendMode: WiredFxBlendMode,
        clip: WiredFxClipRect | null,
        transform: WiredFxColorTransform | null
    ): void {
        const targetX = Math.trunc(x);
        const targetY = Math.trunc(y);
        const rect = this.boundsToClip(this.targetBounds(targetX, targetY, width, height, clip));

        if (rect.width <= 0 || rect.height <= 0 || width <= 0 || height <= 0) return;

        this.draw(source, 1, targetX - Math.trunc(sourceX), targetY - Math.trunc(sourceY), transform, blendMode, rect);
    }

    private drawScaledHorizontalRegion(
        source: WiredFxBitmap,
        sourceX: number,
        sourceWidth: number,
        height: number,
        x: number,
        y: number,
        width: number,
        blendMode: WiredFxBlendMode,
        clip: WiredFxClipRect | null,
        transform: WiredFxColorTransform | null
    ): void {
        const fromX = Math.trunc(sourceX);
        const fromWidth = Math.trunc(sourceWidth);
        const toWidth = Math.trunc(width);
        const toX = Math.trunc(x);
        const toY = Math.trunc(y);
        const scale = fromWidth <= 0 ? 1 : toWidth / fromWidth;
        const rect = this.boundsToClip(this.targetBounds(toX, toY, toWidth, Math.trunc(height), clip));

        if (rect.width <= 0 || rect.height <= 0 || fromWidth <= 0 || height <= 0 || toWidth <= 0) return;

        this.draw(source, scale, toX - fromX * scale, toY, transform, blendMode, rect);
    }

    /** BitmapData.draw(source, Matrix(scaleX, 0, 0, 1, tx, ty), transform, blendMode, clip, false). */
    private draw(source: WiredFxBitmap, scaleX: number, tx: number, ty: number, transform: WiredFxColorTransform | null, blendMode: WiredFxBlendMode, clip: WiredFxClipRect | null): void {
        const image = transform ? transformed(source, transform) : source;
        const ctx = this.ctx;

        ctx.save();

        if (clip) {
            ctx.beginPath();
            ctx.rect(clip.x, clip.y, Math.max(0, clip.width), Math.max(0, clip.height));
            ctx.clip();
        }

        ctx.globalCompositeOperation = COMPOSITE[blendMode] ?? 'source-over';
        ctx.imageSmoothingEnabled = false;
        ctx.setTransform(scaleX, 0, 0, 1, tx, ty);
        ctx.drawImage(image, 0, 0);
        ctx.restore();
    }

    private alphaTransform(opacity: number): WiredFxColorTransform | null {
        const alpha = clampOpacity(opacity);

        return alpha >= 255 ? null : wiredFxColorTransform(1, 1, 1, alpha / 255);
    }

    private withOpacity(transform: WiredFxColorTransform | null, opacity: number): WiredFxColorTransform | null {
        const alpha = clampOpacity(opacity);

        if (!transform) return this.alphaTransform(alpha);

        const ratio = alpha / 255;

        return { ...transform, alphaMultiplier: transform.alphaMultiplier * ratio, alphaOffset: (transform.alphaOffset ?? 0) * ratio };
    }

    private tintTransform(argb: number, opacity: number): WiredFxColorTransform {
        const alpha = clampOpacity(opacity);

        return wiredFxColorTransform(((argb >>> 16) & 0xff) / 255, ((argb >>> 8) & 0xff) / 255, (argb & 0xff) / 255, (((argb >>> 24) & 0xff) * alpha) / 65025);
    }

    private boundsToClip(bounds: Bounds): WiredFxClipRect {
        return { x: bounds.left, y: bounds.top, width: bounds.right - bounds.left, height: bounds.bottom - bounds.top };
    }

    private targetBounds(x: number, y: number, width: number, height: number, clip: WiredFxClipRect | null = null): Bounds {
        const targetX = Math.trunc(x);
        const targetY = Math.trunc(y);
        let left = Math.max(0, targetX);
        let top = Math.max(0, targetY);
        let right = Math.min(this.bitmapData.width, targetX + Math.max(0, Math.trunc(width)));
        let bottom = Math.min(this.bitmapData.height, targetY + Math.max(0, Math.trunc(height)));

        if (clip) {
            left = Math.max(left, clip.x);
            top = Math.max(top, clip.y);
            right = Math.min(right, clip.x + Math.max(0, clip.width));
            bottom = Math.min(bottom, clip.y + Math.max(0, clip.height));
        }

        return { left, top, right: Math.max(left, right), bottom: Math.max(top, bottom) };
    }
}
