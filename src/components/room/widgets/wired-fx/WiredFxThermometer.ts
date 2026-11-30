import { WiredFxBitmap } from './WiredFxAssets';
import { WiredFxBarRendererBase } from './WiredFxBarRendererBase';
import { resolveWiredFxSegmentOverride } from './WiredFxBarHelpers';
import { WiredFxExtra } from './WiredFxColor';
import { WiredFxClipRect, wiredFxClipRect, WiredFxComposer } from './WiredFxComposer';
import { getOrCreateWiredFxPrebake, WiredFxRendererContext } from './WiredFxRenderer';

/** Port of AIR ThermometerHealthPointsRenderer (renderer id 13). */
const SEGMENT_WIDTH = 5;
const FILL_X = 2;
const FILL_Y = 2;
const FRAME_EDGE_WIDTH = 3;
const DARKENING_SLICE_WIDTH = 4;
const LIGHTING_INSET_X = 3;
const LIGHTING_Y = 3;
const SPLITTER_WIDTH = 2;
const SPLITTER_SOURCE_Y = 2;

const ASSETS = {
    background: 'variablefx_thermometer_health_points_background',
    darkening: 'variablefx_thermometer_health_points_darkening',
    fill: 'variablefx_thermometer_health_points_fill',
    lighting: 'variablefx_thermometer_health_points_lighting',
    splitters: 'variablefx_thermometer_health_points_splitters',
    top: 'variablefx_thermometer_health_points_top'
};

type ThermometerAssets = Record<keyof typeof ASSETS, WiredFxBitmap>;

interface ThermometerLayout {
    fillHeight: number;
    fillWidth: number;
    fillX: number;
    fillY: number;
    height: number;
    sliceLeftWidth: number;
    sliceRightWidth: number;
    width: number;
}

interface ThermometerPrebake {
    background: WiredFxBitmap;
    bar: WiredFxBitmap;
    darkening: WiredFxBitmap;
    layout: ThermometerLayout;
    splitters: WiredFxBitmap;
}

const defaultSegmentCount = (width: string): number => ({ extra_small: 4, small: 6, medium: 9, large: 12, extra_large: 15 })[width] ?? 9;

export const resolveWiredFxThermometerFrameWidth = (width: string, extra: WiredFxExtra = null): number => (resolveWiredFxSegmentOverride(extra) ?? defaultSegmentCount(width)) * SEGMENT_WIDTH + 4 + 1;

const fillClip = (layout: ThermometerLayout, width: number): WiredFxClipRect => wiredFxClipRect(layout.fillX, layout.fillY, width, layout.fillHeight);

export class WiredFxThermometerHealthPoints extends WiredFxBarRendererBase {
    private readonly prebake: ThermometerPrebake;

    constructor(context: WiredFxRendererContext) {
        super(context);
        this.prebake = getOrCreateWiredFxPrebake(context.config, () => this.createPrebake(context), 'thermometer_health_points');
    }

    protected get frameWidth(): number {
        return this.prebake.layout.width;
    }

    protected get frameHeight(): number {
        return this.prebake.layout.height;
    }

    protected get progressPixelWidth(): number {
        return this.prebake.layout.fillWidth;
    }

    protected renderFrame(): void {
        const bitmap = this.mutableFrame.bitmapData;

        if (!bitmap) return;

        const composer = new WiredFxComposer(bitmap);
        const filled = this.calculateFilledPixelWidth();

        composer.drawLayer(this.prebake.background, 0, 0, 'normal', 255);

        if (filled > 0) composer.drawLayer(this.prebake.bar, 0, 0, 'normal', 255, fillClip(this.prebake.layout, filled));

        composer.drawLayer(this.prebake.darkening, 0, 0, 'multiply', 255);
        composer.drawLayer(this.prebake.splitters, 0, 0, 'normal', 255);
    }

    private createPrebake(context: WiredFxRendererContext): ThermometerPrebake {
        const assets = this.resolveAssets(context);
        const layout = this.resolveLayout(context.config.width, context.config.extra, assets.background);
        const background = this.createFrameBitmap(layout.width, layout.height);
        const bar = this.createFrameBitmap(layout.width, layout.height);
        const darkening = this.createFrameBitmap(layout.width, layout.height);
        const splitters = this.createFrameBitmap(layout.width, layout.height);

        this.prebakeBackground(background, assets, layout);
        this.prebakeBar(bar, assets, layout);
        this.prebakeDarkening(darkening, assets, layout);
        this.prebakeSplitters(splitters, assets, layout);

        return { background, bar, darkening, layout, splitters };
    }

    private prebakeBackground(bitmap: WiredFxBitmap, assets: ThermometerAssets, layout: ThermometerLayout): void {
        const composer = new WiredFxComposer(bitmap);
        const sliceLeft = Math.max(0, layout.fillX + layout.sliceLeftWidth);
        const sliceRight = Math.max(0, layout.width - layout.fillX - layout.fillWidth + layout.sliceRightWidth);

        composer.clear(0);
        composer.drawThreeSlice(assets.background, sliceLeft, sliceRight, layout.width, 0, 0, 'normal', 255);
    }

    private prebakeBar(bitmap: WiredFxBitmap, assets: ThermometerAssets, layout: ThermometerLayout): void {
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        this.drawFill(composer, assets.fill, layout.fillWidth, layout);
        this.drawLighting(composer, assets.lighting, layout.fillWidth, layout);
    }

    private prebakeDarkening(bitmap: WiredFxBitmap, assets: ThermometerAssets, layout: ThermometerLayout): void {
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        composer.drawThreeSlice(assets.darkening, DARKENING_SLICE_WIDTH, DARKENING_SLICE_WIDTH, layout.fillWidth, layout.fillX, layout.fillY, 'normal', 255);
    }

    private prebakeSplitters(bitmap: WiredFxBitmap, assets: ThermometerAssets, layout: ThermometerLayout): void {
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        this.drawTopPixels(composer, assets.top, layout);
        this.drawSplitters(composer, assets.splitters, layout);
    }

    private drawFill(composer: WiredFxComposer, fill: WiredFxBitmap, width: number, layout: ThermometerLayout): void {
        if (width <= 0 || fill.width <= 0 || fill.height <= 0) return;

        composer.drawTiledChunk(fill, wiredFxClipRect(0, 0, 1, 1), layout.fillX, layout.fillY, width, layout.fillHeight, 'normal', 255);
    }

    private drawLighting(composer: WiredFxComposer, lighting: WiredFxBitmap, width: number, layout: ThermometerLayout): void {
        const lightingWidth = Math.min(width - LIGHTING_INSET_X, layout.fillWidth - 6);

        if (lightingWidth <= 0 || lighting.width < 4 || lighting.height < 2) return;

        composer.drawTiledChunk(lighting, wiredFxClipRect(3, 1, 1, 1), layout.fillX + LIGHTING_INSET_X, LIGHTING_Y, lightingWidth, 1, 'add', 255);
    }

    private drawTopPixels(composer: WiredFxComposer, top: WiredFxBitmap, layout: ThermometerLayout): void {
        const leftSourceX = Math.min(2, top.width - 1);
        const rightSourceX = Math.max(0, top.width - 2 - 1);
        const topSourceY = Math.min(2, top.height - 1);
        const bottomSourceY = Math.max(0, top.height - 2 - 1);
        const left = layout.fillX;
        const right = layout.width - layout.fillX - 1;
        const upper = layout.fillY;
        const lower = layout.fillY + layout.fillHeight - 1;

        this.drawSingleSourcePixel(composer, top, leftSourceX, topSourceY, left, upper);
        this.drawSingleSourcePixel(composer, top, leftSourceX, bottomSourceY, left, lower);
        this.drawSingleSourcePixel(composer, top, rightSourceX, topSourceY, right, upper);
        this.drawSingleSourcePixel(composer, top, rightSourceX, bottomSourceY, right, lower);
    }

    private drawSingleSourcePixel(composer: WiredFxComposer, source: WiredFxBitmap, sourceX: number, sourceY: number, x: number, y: number): void {
        composer.drawTiledChunk(source, wiredFxClipRect(sourceX, sourceY, 1, 1), x, y, 1, 1, 'normal', 255);
    }

    private drawSplitters(composer: WiredFxComposer, splitters: WiredFxBitmap, layout: ThermometerLayout): void {
        const height = Math.min(layout.fillHeight, splitters.height - SPLITTER_SOURCE_Y);
        const width = Math.min(SPLITTER_WIDTH, splitters.width);
        const clip = fillClip(layout, layout.fillWidth);

        if (width <= 0 || height <= 0) return;

        for (let x = SEGMENT_WIDTH; x <= layout.fillWidth - SEGMENT_WIDTH - 1; x += SEGMENT_WIDTH) {
            composer.drawTiledChunk(splitters, wiredFxClipRect(0, SPLITTER_SOURCE_Y, width, height), layout.fillX + x, layout.fillY, width, layout.fillHeight, 'normal', 255, clip);
        }
    }

    private resolveAssets(context: WiredFxRendererContext): ThermometerAssets {
        const layer = (name: string): WiredFxBitmap => {
            const bitmap = context.assetProvider?.getBitmapData(name) ?? null;

            if (!bitmap) throw new Error(`Missing Variable FX thermometer health points layer '${name}'.`);

            return bitmap;
        };

        return {
            background: layer(ASSETS.background),
            darkening: layer(ASSETS.darkening),
            fill: layer(ASSETS.fill),
            lighting: layer(ASSETS.lighting),
            splitters: layer(ASSETS.splitters),
            top: layer(ASSETS.top)
        };
    }

    private resolveLayout(width: string, extra: WiredFxExtra, background: WiredFxBitmap): ThermometerLayout {
        const frameWidth = resolveWiredFxThermometerFrameWidth(width, extra);

        return {
            fillHeight: Math.max(1, background.height - 4),
            fillWidth: Math.max(0, frameWidth - 4),
            fillX: FILL_X,
            fillY: FILL_Y,
            height: background.height,
            sliceLeftWidth: FRAME_EDGE_WIDTH,
            sliceRightWidth: FRAME_EDGE_WIDTH,
            width: frameWidth
        };
    }
}
