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
import { WiredFxBlendMode, WiredFxClipRect, WiredFxComposer, wiredFxClipRect } from './WiredFxComposer';
import { resolveWiredFxConfiguredIcon, WiredFxConfiguredIcon, WiredFxIconLayout } from './WiredFxIcon';
import { getOrCreateWiredFxPrebake, WiredFxRendererContext } from './WiredFxRenderer';

const BLOCK_WIDTH = 7;
const SPLITTER_WIDTH = 1;
const CHROME_EDGE_WIDTH = 3;
const FRAME_HEIGHT = 13;
const FILL_Y = 3;
const FILL_HEIGHT = 7;
const BLOCK_CHUNK_WIDTH = 8;

const ASSETS = {
    background: 'variablefx_block_bar_background',
    bar: 'variablefx_block_bar_fill',
    darkening: 'variablefx_block_bar_darkening',
    lighting: 'variablefx_block_bar_lighting',
    metallic: 'variablefx_block_bar_metallic',
    splitters: 'variablefx_block_bar_splitters'
};

interface BlockLayout extends WiredFxBarLayout {
    blockCount: number;
    blockWidth: number;
    splitterWidth: number;
}

interface BlockAssets {
    background: WiredFxBitmap;
    bar: WiredFxBitmap;
    metallic: WiredFxBitmap | null;
    overlays: WiredFxBarOverlay[];
    splitters: WiredFxBitmap;
}

interface BlockPrebake {
    assets: BlockAssets;
    backgroundPrebake: WiredFxBitmap;
    barPrebake: WiredFxBitmap | null;
    foregroundPrebake: WiredFxBitmap;
    iconLayout: WiredFxIconLayout;
    layout: BlockLayout;
}

export const resolveWiredFxBlockBarBlockCount = (widthName: string, extra: WiredFxExtra): number =>
    resolveWiredFxSegmentCount(widthName, extra, resolveWiredFxDefaultSegmentCount);

const resolveLayout = (widthName: string, extra: WiredFxExtra): BlockLayout => {
    const blockCount = resolveWiredFxBlockBarBlockCount(widthName, extra);
    const fillWidth = blockCount * BLOCK_WIDTH + (blockCount - 1) * SPLITTER_WIDTH;

    return {
        blockCount,
        blockWidth: BLOCK_WIDTH,
        fillHeight: FILL_HEIGHT,
        fillWidth,
        fillX: CHROME_EDGE_WIDTH,
        fillY: FILL_Y,
        height: FRAME_HEIGHT,
        sliceLeftWidth: CHROME_EDGE_WIDTH,
        sliceRightWidth: CHROME_EDGE_WIDTH,
        splitterWidth: SPLITTER_WIDTH,
        width: fillWidth + CHROME_EDGE_WIDTH * 2
    };
};

/** Port of AIR BlockProgressBarRenderer (renderer id 2). */
export class WiredFxBlockProgressBar extends WiredFxBarRendererBase {
    private readonly assets: BlockAssets;
    private readonly backgroundPrebake: WiredFxBitmap;
    private readonly barPrebake: WiredFxBitmap | null;
    private readonly foregroundPrebake: WiredFxBitmap;
    private readonly iconLayout: WiredFxIconLayout;
    private readonly layout: BlockLayout;
    private barCache: WiredFxBitmap | null = null;
    private barCacheArgb = -1;

    constructor(context: WiredFxRendererContext) {
        super(context);

        const prebake = getOrCreateWiredFxPrebake(context.config, () => this.createPrebake(context), 'block-progress-bar');

        this.assets = prebake.assets;
        this.backgroundPrebake = prebake.backgroundPrebake;
        this.barPrebake = prebake.barPrebake;
        this.foregroundPrebake = prebake.foregroundPrebake;
        this.iconLayout = prebake.iconLayout;
        this.layout = prebake.layout;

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

    private createPrebake(context: WiredFxRendererContext): BlockPrebake {
        const layout = resolveLayout(context.config.width, context.config.extra);
        const assets = this.resolveAssets();
        const icon = resolveWiredFxConfiguredIcon(context);
        const iconLayout = resolveWiredFxBarIconOverlayLayout(context, layout, icon);
        const paintColor = resolveWiredFxPaintColor(context.config.color, context.config.extra);
        const isDynamicPaint = isWiredFxDynamicPaintColor(context.config.color);
        const backgroundPrebake = createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
        const foregroundPrebake = createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
        const barPrebake = isDynamicPaint ? null : createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);

        prebakeWiredFxBarBackground(backgroundPrebake, assets.background, layout, iconLayout);
        this.prebakeForeground(foregroundPrebake, assets, layout, iconLayout, icon);

        if (barPrebake) this.drawBarBitmap(barPrebake, (0xff000000 | paintColor.rgb) >>> 0, assets, layout, iconLayout);

        return { assets, backgroundPrebake, barPrebake, foregroundPrebake, iconLayout, layout };
    }

    private prebakeForeground(bitmap: WiredFxBitmap, assets: BlockAssets, layout: BlockLayout, iconLayout: WiredFxIconLayout, icon: WiredFxConfiguredIcon | null): void {
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        this.drawSplitters(composer, assets.splitters, iconLayout.contentX, iconLayout.contentY, layout);

        if (icon) composer.drawLayer(icon.bitmapData, iconLayout.iconX, iconLayout.iconY, 'normal', 255);
    }

    private resolveBarPrebakeOrCache(): WiredFxBitmap {
        if (this.barPrebake) return this.barPrebake;

        if (this.barCacheArgb !== this.displayedFillArgb) {
            this.barCacheArgb = this.displayedFillArgb;
            this.drawBarBitmap(this.barCache, this.displayedFillArgb, this.assets, this.layout, this.iconLayout);
        }

        return this.barCache;
    }

    private drawBarBitmap(bitmap: WiredFxBitmap, argb: number, assets: BlockAssets, layout: BlockLayout, iconLayout: WiredFxIconLayout): void {
        const contentX = iconLayout.contentX;
        const contentY = iconLayout.contentY;
        const clip = resolveWiredFxBarFillClip(layout.fillWidth, layout, iconLayout);
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        composer.fillRect(contentX + layout.fillX, contentY + layout.fillY, layout.fillWidth, layout.fillHeight, argb);
        this.drawRepeatedFillLayer(composer, assets.bar, 'multiply', contentX, contentY, clip, layout);

        if (assets.metallic) this.drawRepeatedFillLayer(composer, assets.metallic, 'normal', contentX, contentY, clip, layout);

        for (const overlay of assets.overlays) this.drawRepeatedFillLayer(composer, overlay.layer, overlay.blendMode, contentX, contentY, clip, layout);
    }

    private drawRepeatedFillLayer(
        composer: WiredFxComposer,
        layer: WiredFxBitmap,
        blendMode: WiredFxBlendMode,
        contentX: number,
        contentY: number,
        clip: WiredFxClipRect,
        layout: BlockLayout
    ): void {
        if (clip.width <= 0) return;

        composer.drawTiledChunk(
            layer,
            wiredFxClipRect(0, 0, BLOCK_CHUNK_WIDTH, layout.fillHeight),
            contentX + layout.fillX,
            contentY + layout.fillY,
            layout.fillWidth,
            layout.fillHeight,
            blendMode,
            255,
            clip
        );
    }

    private drawSplitters(composer: WiredFxComposer, splitters: WiredFxBitmap, contentX: number, contentY: number, layout: BlockLayout): void {
        for (let block = 1; block <= layout.blockCount; block++) {
            const x = contentX + layout.fillX + block * BLOCK_CHUNK_WIDTH - layout.splitterWidth;

            composer.drawTiledChunk(
                splitters,
                wiredFxClipRect(0, layout.fillY, layout.splitterWidth, layout.fillHeight),
                x,
                contentY + layout.fillY,
                layout.splitterWidth,
                layout.fillHeight,
                'normal',
                255
            );
        }
    }

    private resolveAssets(): BlockAssets {
        const isMetallic = resolveWiredFxPaintColor(this.context.config.color, this.context.config.extra).isMetallic;
        const darkening = this.getLayer(ASSETS.darkening);
        const lighting = this.getLayer(ASSETS.lighting);

        return {
            background: this.getLayer(ASSETS.background),
            bar: this.getLayer(ASSETS.bar),
            metallic: isMetallic ? this.getLayer(ASSETS.metallic) : null,
            overlays: resolveWiredFxShadingOverlays(lighting, darkening, isMetallic),
            splitters: this.getLayer(ASSETS.splitters)
        };
    }

    private getLayer(name: string): WiredFxBitmap {
        return requireWiredFxBarLayer(this.context, 'block progress bar', name);
    }
}
