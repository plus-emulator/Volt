import { createWiredFxBitmap, WiredFxBitmap } from './WiredFxAssets';
import {
    prebakeWiredFxBarBackground,
    requireWiredFxBarLayer,
    resolveWiredFxBarFillClip,
    resolveWiredFxBarIconOverlayLayout,
    resolveWiredFxDefaultSegmentCount,
    resolveWiredFxSegmentCount,
    resolveWiredFxShadingOverlays,
    WiredFxBarLayout,
    WiredFxBarOverlay
} from './WiredFxBarHelpers';
import { WiredFxBarRendererBase } from './WiredFxBarRendererBase';
import { isWiredFxDynamicPaintColor, resolveWiredFxPaintColor, WiredFxExtra } from './WiredFxColor';
import { WiredFxComposer } from './WiredFxComposer';
import { resolveWiredFxConfiguredIcon, WiredFxConfiguredIcon, WiredFxIconLayout } from './WiredFxIcon';
import { getOrCreateWiredFxPrebake, WiredFxRendererContext } from './WiredFxRenderer';

const FRAME_HEIGHT = 13;
const CHROME_EDGE_WIDTH = 3;
const FILL_Y = 3;
const FILL_HEIGHT = 7;
const ARROW_WIDTH = 9;
const BAR_CHUNK_WIDTH = 11;
const FIRST_SPLITTER_X = 7;

const ASSETS = {
    background: 'variablefx_arrow_bar_background',
    barChunk: 'variablefx_arrow_bar_chunk',
    darkening: 'variablefx_arrow_bar_darkening',
    lighting: 'variablefx_arrow_bar_lighting',
    metallic: 'variablefx_arrow_bar_metallic',
    splitter: 'variablefx_arrow_bar_splitter',
    splitterLeft: 'variablefx_arrow_bar_splitter_left'
};

interface ArrowLayout extends WiredFxBarLayout {
    arrowCount: number;
}

interface ArrowAssets {
    background: WiredFxBitmap;
    barChunk: WiredFxBitmap;
    darkening: WiredFxBitmap;
    lighting: WiredFxBitmap;
    metallic: WiredFxBitmap | null;
    splitter: WiredFxBitmap;
    splitterLeft: WiredFxBitmap;
}

interface ArrowPrebake {
    assets: ArrowAssets;
    backgroundPrebake: WiredFxBitmap;
    barPrebake: WiredFxBitmap | null;
    foregroundPrebake: WiredFxBitmap;
    iconLayout: WiredFxIconLayout;
    layout: ArrowLayout;
    overlays: WiredFxBarOverlay[];
}

export const resolveWiredFxArrowBarArrowCount = (widthName: string, extra: WiredFxExtra): number =>
    resolveWiredFxSegmentCount(widthName, extra, resolveWiredFxDefaultSegmentCount);

export const resolveWiredFxArrowBarFrameWidth = (widthName: string, extra: WiredFxExtra): number => CHROME_EDGE_WIDTH * 2 + resolveWiredFxArrowBarArrowCount(widthName, extra) * ARROW_WIDTH;

const resolveLayout = (widthName: string, extra: WiredFxExtra): ArrowLayout => {
    const arrowCount = resolveWiredFxArrowBarArrowCount(widthName, extra);
    const fillWidth = arrowCount * ARROW_WIDTH;

    return {
        arrowCount,
        fillHeight: FILL_HEIGHT,
        fillWidth,
        fillX: CHROME_EDGE_WIDTH,
        fillY: FILL_Y,
        height: FRAME_HEIGHT,
        sliceLeftWidth: CHROME_EDGE_WIDTH,
        sliceRightWidth: CHROME_EDGE_WIDTH,
        width: fillWidth + CHROME_EDGE_WIDTH * 2
    };
};

/** Port of AIR ArrowProgressBarRenderer (renderer id 4). */
export class WiredFxArrowProgressBar extends WiredFxBarRendererBase {
    private readonly assets: ArrowAssets;
    private readonly backgroundPrebake: WiredFxBitmap;
    private readonly barPrebake: WiredFxBitmap | null;
    private readonly foregroundPrebake: WiredFxBitmap;
    private readonly iconLayout: WiredFxIconLayout;
    private readonly layout: ArrowLayout;
    private readonly overlays: WiredFxBarOverlay[];
    private barCache: WiredFxBitmap | null = null;
    private barCacheArgb = -1;

    constructor(context: WiredFxRendererContext) {
        super(context);

        const prebake = getOrCreateWiredFxPrebake(context.config, () => this.createPrebake(context), 'arrow-progress-bar');

        this.assets = prebake.assets;
        this.backgroundPrebake = prebake.backgroundPrebake;
        this.barPrebake = prebake.barPrebake;
        this.foregroundPrebake = prebake.foregroundPrebake;
        this.iconLayout = prebake.iconLayout;
        this.layout = prebake.layout;
        this.overlays = prebake.overlays;

        if (!this.barPrebake) this.barCache = createWiredFxBitmap(this.iconLayout.frameWidth, this.iconLayout.frameHeight);
    }

    protected get frameWidth(): number {
        return this.iconLayout.frameWidth;
    }

    protected get frameHeight(): number {
        return this.iconLayout.frameHeight;
    }

    protected get progressPixelWidth(): number {
        return Math.trunc(this.layout.fillWidth);
    }

    protected renderFrame(_now: number): void {
        const bitmap = this.mutableFrame.bitmapData;

        if (!bitmap) return;

        const composer = new WiredFxComposer(bitmap);
        const filled = this.calculateFilledPixelWidth();

        composer.drawLayer(this.backgroundPrebake, 0, 0, 'normal', 255);

        if (filled > 0) composer.drawLayer(this.resolveBarPrebakeOrCache(), 0, 0, 'normal', 255, resolveWiredFxBarFillClip(filled, this.layout, this.iconLayout));

        composer.drawLayer(this.foregroundPrebake, 0, 0, 'normal', 255);
    }

    private createPrebake(context: WiredFxRendererContext): ArrowPrebake {
        const layout = resolveLayout(context.config.width, context.config.extra);
        const assets = this.resolveAssets();
        const icon = resolveWiredFxConfiguredIcon(context);
        const iconLayout = resolveWiredFxBarIconOverlayLayout(context, layout, icon);
        const paintColor = resolveWiredFxPaintColor(context.config.color, context.config.extra);
        const overlays = resolveWiredFxShadingOverlays(assets.lighting, assets.darkening, paintColor.isMetallic);
        const isDynamicPaint = isWiredFxDynamicPaintColor(context.config.color);
        const backgroundPrebake = createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
        const foregroundPrebake = createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
        const barPrebake = isDynamicPaint ? null : createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);

        prebakeWiredFxBarBackground(backgroundPrebake, assets.background, layout, iconLayout);
        this.prebakeForeground(foregroundPrebake, assets, layout, iconLayout, icon);

        if (barPrebake) this.drawBarBitmap(barPrebake, (0xff000000 | paintColor.rgb) >>> 0, assets, overlays, layout, iconLayout);

        return { assets, backgroundPrebake, barPrebake, foregroundPrebake, iconLayout, layout, overlays };
    }

    private prebakeForeground(bitmap: WiredFxBitmap, assets: ArrowAssets, layout: ArrowLayout, iconLayout: WiredFxIconLayout, icon: WiredFxConfiguredIcon | null): void {
        const clip = resolveWiredFxBarFillClip(layout.fillWidth, layout, iconLayout);
        const composer = new WiredFxComposer(bitmap);
        const fillX = iconLayout.contentX + layout.fillX;
        const fillY = iconLayout.contentY + layout.fillY;

        composer.clear(0);
        composer.drawLayer(assets.splitterLeft, fillX, fillY, 'normal', 255, clip);

        for (let x = FIRST_SPLITTER_X; x < layout.fillWidth; x += ARROW_WIDTH) composer.drawLayer(assets.splitter, fillX + x, fillY, 'normal', 255, clip);

        if (icon) composer.drawLayer(icon.bitmapData, iconLayout.iconX, iconLayout.iconY, 'normal', 255);
    }

    private resolveBarPrebakeOrCache(): WiredFxBitmap {
        if (this.barPrebake) return this.barPrebake;

        if (this.barCacheArgb !== this.displayedFillArgb) {
            this.barCacheArgb = this.displayedFillArgb;
            this.drawBarBitmap(this.barCache, this.displayedFillArgb, this.assets, this.overlays, this.layout, this.iconLayout);
        }

        return this.barCache;
    }

    private drawBarBitmap(bitmap: WiredFxBitmap, argb: number, assets: ArrowAssets, overlays: WiredFxBarOverlay[], layout: ArrowLayout, iconLayout: WiredFxIconLayout): void {
        const chunk = this.createBarChunkBitmap(argb, assets, overlays);
        const clip = resolveWiredFxBarFillClip(layout.fillWidth, layout, iconLayout);
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);

        for (let x = 0; x < layout.fillWidth; x += ARROW_WIDTH) {
            composer.drawLayer(chunk, iconLayout.contentX + layout.fillX + x, iconLayout.contentY + layout.fillY, 'normal', 255, clip);
        }
    }

    private createBarChunkBitmap(argb: number, assets: ArrowAssets, overlays: WiredFxBarOverlay[]): WiredFxBitmap {
        const chunk = createWiredFxBitmap(BAR_CHUNK_WIDTH, FILL_HEIGHT);
        const composer = new WiredFxComposer(chunk);

        composer.clear(0);
        composer.drawTintedLayer(assets.barChunk, 0, 0, argb, 'normal', 255);

        if (assets.metallic) composer.drawLayer(assets.metallic, 0, 0, 'add', 255);

        for (const overlay of overlays) composer.drawLayer(overlay.layer, 0, 0, overlay.blendMode, 255);

        return chunk;
    }

    private resolveAssets(): ArrowAssets {
        const isMetallic = resolveWiredFxPaintColor(this.context.config.color, this.context.config.extra).isMetallic;

        return {
            background: this.getLayer(ASSETS.background),
            barChunk: this.getLayer(ASSETS.barChunk),
            darkening: this.getLayer(ASSETS.darkening),
            lighting: this.getLayer(ASSETS.lighting),
            metallic: isMetallic ? this.getLayer(ASSETS.metallic) : null,
            splitter: this.getLayer(ASSETS.splitter),
            splitterLeft: this.getLayer(ASSETS.splitterLeft)
        };
    }

    private getLayer(name: string): WiredFxBitmap {
        return requireWiredFxBarLayer(this.context, 'arrow progress bar', name);
    }
}
