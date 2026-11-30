import { createWiredFxBitmap, WiredFxBitmap } from './WiredFxAssets';
import {
    prebakeWiredFxBarBackground,
    requireWiredFxBarLayer,
    resolveWiredFxBarFillClip,
    resolveWiredFxBarIconOverlayLayout,
    scaleWiredFxRgbValueInHsv,
    WiredFxBarLayout,
    WiredFxBarOverlay
} from './WiredFxBarHelpers';
import { WiredFxBarRendererBase } from './WiredFxBarRendererBase';
import { isWiredFxDynamicPaintColor, resolveWiredFxPaintColor } from './WiredFxColor';
import { WiredFxBlendMode, WiredFxComposer } from './WiredFxComposer';
import { resolveWiredFxConfiguredIcon, WiredFxConfiguredIcon, WiredFxIconLayout } from './WiredFxIcon';
import { getOrCreateWiredFxPrebake, WiredFxRendererContext } from './WiredFxRenderer';

const FRAME_HEIGHT = 13;
const CHROME_EDGE_WIDTH = 3;
const FILL_Y = 3;
const FILL_HEIGHT = 7;
const FILL_OVERLAY_SLICE_WIDTH = 3;
const LIGHTING_SLICE_LEFT_WIDTH = 9;
const BAR_END_WIDTH = 2;
const BAR_END_MINIMUM_FILL_WIDTH = 4;
const STRIPE_PERIOD_PX = 10;
const STRIPE_STEP_MS = 70;
const STRIPE_VALUE_SCALE = 0.5;

const ASSETS = {
    background: 'variablefx_striped_bar_background',
    bar: 'variablefx_striped_bar_fill',
    darkening: 'variablefx_striped_bar_darkening',
    darkeningMetallic: 'variablefx_striped_bar_darkening_metallic',
    lighting: 'variablefx_striped_bar_lighting',
    lightingMetallic: 'variablefx_striped_bar_lighting_metallic',
    metallic: 'variablefx_striped_bar_metallic',
    stripe: 'variablefx_striped_bar_stripe'
};

interface StripedAssets {
    background: WiredFxBitmap;
    bar: WiredFxBitmap;
    darkening: WiredFxBitmap;
    lighting: WiredFxBitmap;
    metallic: WiredFxBitmap | null;
    stripe: WiredFxBitmap;
}

interface StripedOverlay extends WiredFxBarOverlay {
    sliceLeftWidth: number;
    sliceRightWidth: number;
}

interface StripedPrebake {
    assets: StripedAssets;
    backgroundPrebake: WiredFxBitmap;
    barEndPrebake: WiredFxBitmap | null;
    barPrebake: WiredFxBitmap | null;
    barShapePrebake: WiredFxBitmap;
    foregroundPrebake: WiredFxBitmap | null;
    iconLayout: WiredFxIconLayout;
    layout: WiredFxBarLayout;
    overlays: StripedOverlay[];
    stripesOverlayPrebake: WiredFxBitmap | null;
    stripesOverlayShapePrebake: WiredFxBitmap;
}

export const resolveWiredFxStripedBarFrameWidth = (widthName: string): number => {
    switch (widthName) {
        case 'extra_small':
            return 29;
        case 'small':
            return 37;
        case 'large':
            return 69;
        case 'extra_large':
            return 85;
        default:
            return 53;
    }
};

const resolveLayout = (widthName: string): WiredFxBarLayout => {
    const width = resolveWiredFxStripedBarFrameWidth(widthName);

    return {
        fillHeight: FILL_HEIGHT,
        fillWidth: Math.max(0, width - CHROME_EDGE_WIDTH * 2),
        fillX: CHROME_EDGE_WIDTH,
        fillY: FILL_Y,
        height: FRAME_HEIGHT,
        sliceLeftWidth: CHROME_EDGE_WIDTH,
        sliceRightWidth: CHROME_EDGE_WIDTH,
        width
    };
};

const resolveOverlays = (assets: StripedAssets): StripedOverlay[] => [
    { blendMode: 'multiply', layer: assets.darkening, sliceLeftWidth: FILL_OVERLAY_SLICE_WIDTH, sliceRightWidth: FILL_OVERLAY_SLICE_WIDTH },
    { blendMode: 'add', layer: assets.lighting, sliceLeftWidth: LIGHTING_SLICE_LEFT_WIDTH, sliceRightWidth: FILL_OVERLAY_SLICE_WIDTH }
];

const resolveStripeRgb = (rgb: number): number => scaleWiredFxRgbValueInHsv(rgb, STRIPE_VALUE_SCALE);

const resolveStripePhase = (now: number): number => (now <= 0 ? 0 : Math.trunc(now / STRIPE_STEP_MS) % STRIPE_PERIOD_PX);

const resolveStripeLayerX = (now: number): number => resolveStripePhase(now) - STRIPE_PERIOD_PX;

const shouldDrawBarEnd = (filled: number): boolean => filled >= BAR_END_MINIMUM_FILL_WIDTH;

/** Port of AIR StripedProgressBarRenderer (renderer id 3). */
export class WiredFxStripedProgressBar extends WiredFxBarRendererBase {
    private readonly assets: StripedAssets;
    private readonly backgroundPrebake: WiredFxBitmap;
    private readonly barEndPrebake: WiredFxBitmap | null;
    private readonly barPrebake: WiredFxBitmap | null;
    private readonly barShapePrebake: WiredFxBitmap;
    private readonly foregroundPrebake: WiredFxBitmap | null;
    private readonly iconLayout: WiredFxIconLayout;
    private readonly layout: WiredFxBarLayout;
    private readonly overlays: StripedOverlay[];
    private readonly stripesOverlayPrebake: WiredFxBitmap | null;
    private readonly stripesOverlayShapePrebake: WiredFxBitmap;
    private barCache: WiredFxBitmap | null = null;
    private barEndCache: WiredFxBitmap | null = null;
    private barCacheArgb = -1;
    private stripesOverlayCache: WiredFxBitmap | null = null;
    private stripesOverlayCacheArgb = -1;
    private renderedStripePhase = -1;

    constructor(context: WiredFxRendererContext) {
        super(context);

        const prebake = getOrCreateWiredFxPrebake(context.config, () => this.createPrebake(context), 'striped-progress-bar');

        this.assets = prebake.assets;
        this.backgroundPrebake = prebake.backgroundPrebake;
        this.barEndPrebake = prebake.barEndPrebake;
        this.barPrebake = prebake.barPrebake;
        this.barShapePrebake = prebake.barShapePrebake;
        this.foregroundPrebake = prebake.foregroundPrebake;
        this.iconLayout = prebake.iconLayout;
        this.layout = prebake.layout;
        this.overlays = prebake.overlays;
        this.stripesOverlayPrebake = prebake.stripesOverlayPrebake;
        this.stripesOverlayShapePrebake = prebake.stripesOverlayShapePrebake;

        if (!this.barPrebake) {
            this.barCache = createWiredFxBitmap(this.iconLayout.frameWidth, this.iconLayout.frameHeight);
            this.barEndCache = createWiredFxBitmap(BAR_END_WIDTH, this.iconLayout.frameHeight);
        }

        if (!this.stripesOverlayPrebake) this.stripesOverlayCache = createWiredFxBitmap(this.stripesOverlayShapePrebake.width, this.stripesOverlayShapePrebake.height);
    }

    /** The stripes move while any part of the bar is filled. */
    get isContinuous(): boolean {
        return this.calculateFilledPixelWidth() > 0;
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

    protected renderFrame(now: number): void {
        const bitmap = this.mutableFrame.bitmapData;

        if (!bitmap) return;

        const composer = new WiredFxComposer(bitmap);
        const filled = this.calculateFilledPixelWidth();

        composer.drawLayer(this.backgroundPrebake, 0, 0, 'normal', 255);

        if (filled > 0) {
            const clip = resolveWiredFxBarFillClip(filled, this.layout, this.iconLayout);

            composer.drawLayer(this.resolveBarPrebakeOrCache(), 0, 0, 'normal', 255, clip);

            if (shouldDrawBarEnd(filled)) {
                composer.drawLayer(
                    this.resolveBarEndPrebakeOrCache(),
                    this.iconLayout.contentX + this.layout.fillX + filled - BAR_END_WIDTH,
                    0,
                    'normal',
                    255,
                    resolveWiredFxBarFillClip(this.layout.fillWidth, this.layout, this.iconLayout)
                );
            }

            composer.drawLayer(this.resolveStripesOverlayPrebakeOrCache(), resolveStripeLayerX(now), 0, 'multiply', 255, clip);
        }

        if (this.foregroundPrebake) composer.drawLayer(this.foregroundPrebake, 0, 0, 'normal', 255);
    }

    protected hasRendererSpecificRenderChange(now: number): boolean {
        return this.calculateFilledPixelWidth() > 0 && resolveStripePhase(now) !== this.renderedStripePhase;
    }

    protected didRenderFrame(now: number): void {
        this.renderedStripePhase = resolveStripePhase(now);
    }

    private createPrebake(context: WiredFxRendererContext): StripedPrebake {
        const layout = resolveLayout(context.config.width);
        const assets = this.resolveAssets();
        const icon = resolveWiredFxConfiguredIcon(context);
        const iconLayout = resolveWiredFxBarIconOverlayLayout(context, layout, icon);
        const paintColor = resolveWiredFxPaintColor(context.config.color, context.config.extra);
        const overlays = resolveOverlays(assets);
        const isDynamicPaint = isWiredFxDynamicPaintColor(context.config.color);
        const backgroundPrebake = createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
        const barShapePrebake = createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
        const foregroundPrebake = iconLayout.hasIcon ? createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight) : null;
        const stripesOverlayShapePrebake = createWiredFxBitmap(iconLayout.frameWidth + STRIPE_PERIOD_PX + assets.stripe.width, iconLayout.frameHeight);
        const barPrebake = isDynamicPaint ? null : createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
        const barEndPrebake = isDynamicPaint ? null : createWiredFxBitmap(BAR_END_WIDTH, iconLayout.frameHeight);
        const stripesOverlayPrebake = isDynamicPaint ? null : createWiredFxBitmap(stripesOverlayShapePrebake.width, stripesOverlayShapePrebake.height);

        prebakeWiredFxBarBackground(backgroundPrebake, assets.background, layout, iconLayout);
        this.prebakeBarShape(barShapePrebake, assets, layout, iconLayout);
        this.prebakeForeground(foregroundPrebake, icon, iconLayout);
        this.prebakeStripesOverlayShape(stripesOverlayShapePrebake, assets, layout, iconLayout);

        if (barPrebake && barEndPrebake && stripesOverlayPrebake) {
            this.drawBarBitmap(barPrebake, barEndPrebake, (0xff000000 | paintColor.rgb) >>> 0, barShapePrebake, assets, overlays, layout, iconLayout);
            this.drawStripesOverlayBitmap(stripesOverlayPrebake, (0xff000000 | resolveStripeRgb(paintColor.rgb)) >>> 0, stripesOverlayShapePrebake);
        }

        return {
            assets,
            backgroundPrebake,
            barEndPrebake,
            barPrebake,
            barShapePrebake,
            foregroundPrebake,
            iconLayout,
            layout,
            overlays,
            stripesOverlayPrebake,
            stripesOverlayShapePrebake
        };
    }

    private prebakeBarShape(bitmap: WiredFxBitmap, assets: StripedAssets, layout: WiredFxBarLayout, iconLayout: WiredFxIconLayout): void {
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        composer.drawThreeSlice(assets.bar, layout.sliceLeftWidth, layout.sliceRightWidth, layout.fillWidth, iconLayout.contentX + layout.fillX, iconLayout.contentY + layout.fillY, 'normal', 255);
    }

    private prebakeForeground(bitmap: WiredFxBitmap | null, icon: WiredFxConfiguredIcon | null, iconLayout: WiredFxIconLayout): void {
        if (!bitmap || !icon) return;

        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        composer.drawLayer(icon.bitmapData, iconLayout.iconX, iconLayout.iconY, 'normal', 255);
    }

    private prebakeStripesOverlayShape(bitmap: WiredFxBitmap, assets: StripedAssets, layout: WiredFxBarLayout, iconLayout: WiredFxIconLayout): void {
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);

        for (let x = 0; x <= layout.fillWidth + STRIPE_PERIOD_PX; x += STRIPE_PERIOD_PX) {
            composer.drawLayer(assets.stripe, iconLayout.contentX + layout.fillX + x, iconLayout.contentY + layout.fillY, 'normal', 255);
        }
    }

    private resolveBarPrebakeOrCache(): WiredFxBitmap {
        if (this.barPrebake) return this.barPrebake;

        this.resolveDynamicBarCaches();

        return this.barCache;
    }

    private resolveBarEndPrebakeOrCache(): WiredFxBitmap {
        if (this.barEndPrebake) return this.barEndPrebake;

        this.resolveDynamicBarCaches();

        return this.barEndCache;
    }

    private resolveStripesOverlayPrebakeOrCache(): WiredFxBitmap {
        if (this.stripesOverlayPrebake) return this.stripesOverlayPrebake;

        const argb = (0xff000000 | resolveStripeRgb(this.displayedFillArgb & 0xffffff)) >>> 0;

        if (this.stripesOverlayCacheArgb !== argb) {
            this.stripesOverlayCacheArgb = argb;
            this.drawStripesOverlayBitmap(this.stripesOverlayCache, argb, this.stripesOverlayShapePrebake);
        }

        return this.stripesOverlayCache;
    }

    private resolveDynamicBarCaches(): void {
        const argb = this.displayedFillArgb;

        if (this.barCacheArgb === argb) return;

        this.barCacheArgb = argb;
        this.drawBarBitmap(this.barCache, this.barEndCache, argb, this.barShapePrebake, this.assets, this.overlays, this.layout, this.iconLayout);
    }

    private drawBarBitmap(
        bitmap: WiredFxBitmap,
        barEnd: WiredFxBitmap,
        argb: number,
        barShape: WiredFxBitmap,
        assets: StripedAssets,
        overlays: StripedOverlay[],
        layout: WiredFxBarLayout,
        iconLayout: WiredFxIconLayout
    ): void {
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        composer.drawTintedLayer(barShape, 0, 0, argb, 'normal', 255);

        if (assets.metallic) this.drawFullFillLayer(composer, assets.metallic, 'add', layout, iconLayout, LIGHTING_SLICE_LEFT_WIDTH, FILL_OVERLAY_SLICE_WIDTH);

        for (const overlay of overlays) this.drawFullFillLayer(composer, overlay.layer, overlay.blendMode, layout, iconLayout, overlay.sliceLeftWidth, overlay.sliceRightWidth);

        this.drawBarEndBitmap(barEnd, bitmap, layout, iconLayout);
    }

    private drawStripesOverlayBitmap(bitmap: WiredFxBitmap, argb: number, shape: WiredFxBitmap): void {
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        composer.drawTintedLayer(shape, 0, 0, argb, 'normal', 255);
    }

    /** Copies the last pixels of the full bar so the rounded end can follow the fill edge. */
    private drawBarEndBitmap(barEnd: WiredFxBitmap, bar: WiredFxBitmap, layout: WiredFxBarLayout, iconLayout: WiredFxIconLayout): void {
        const composer = new WiredFxComposer(barEnd);

        composer.clear(0);
        composer.drawLayer(bar, -(iconLayout.contentX + layout.fillX + layout.fillWidth - BAR_END_WIDTH), 0, 'normal', 255);
    }

    private drawFullFillLayer(
        composer: WiredFxComposer,
        layer: WiredFxBitmap,
        blendMode: WiredFxBlendMode,
        layout: WiredFxBarLayout,
        iconLayout: WiredFxIconLayout,
        sliceLeftWidth: number,
        sliceRightWidth: number
    ): void {
        composer.drawRepeatedThreeSlice(layer, sliceLeftWidth, sliceRightWidth, layout.fillWidth, iconLayout.contentX + layout.fillX, iconLayout.contentY + layout.fillY, blendMode, 255);
    }

    private resolveAssets(): StripedAssets {
        const isMetallic = resolveWiredFxPaintColor(this.context.config.color, this.context.config.extra).isMetallic;

        return {
            background: this.getLayer(ASSETS.background),
            bar: this.getLayer(ASSETS.bar),
            darkening: isMetallic ? this.getLayer(ASSETS.darkeningMetallic) : this.getLayer(ASSETS.darkening),
            lighting: isMetallic ? this.getLayer(ASSETS.lightingMetallic) : this.getLayer(ASSETS.lighting),
            metallic: isMetallic ? this.getLayer(ASSETS.metallic) : null,
            stripe: this.getLayer(ASSETS.stripe)
        };
    }

    private getLayer(name: string): WiredFxBitmap {
        return requireWiredFxBarLayer(this.context, 'striped progress bar', name);
    }
}
