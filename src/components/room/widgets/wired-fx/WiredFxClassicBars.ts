import { createWiredFxBitmap, WiredFxBitmap } from './WiredFxAssets';
import { resolveWiredFxBackgroundSliceLeftWidth, resolveWiredFxBackgroundSliceRightWidth } from './WiredFxBarHelpers';
import { WiredFxBarRendererBase } from './WiredFxBarRendererBase';
import { isWiredFxDynamicPaintColor, resolveWiredFxPaintColor } from './WiredFxColor';
import { WiredFxBlendMode, WiredFxClipRect, WiredFxComposer, wiredFxClipRect } from './WiredFxComposer';
import {
    resolveWiredFxBarIconLayout,
    resolveWiredFxConfiguredIcon,
    resolveWiredFxIconAlignment,
    WiredFxConfiguredIcon,
    WiredFxIconLayout
} from './WiredFxIcon';
import { getOrCreateWiredFxPrebake, WiredFxRendererContext } from './WiredFxRenderer';

/** Ports of AIR ClassicProgressBarRenderer, ClassicMiniProgressBarRenderer, HealthProgressBarRenderer, BossHealthBarRenderer and VariableFxBarSliceUtils. */
interface BarAssetNames {
    background: string;
    bar: string;
    darkening: string;
    lighting: string;
    metallic: string | null;
}

interface BarLayoutMetrics {
    fillX: number;
    fillY: number;
    sliceLeftWidth: number;
    sliceRightWidth: number;
}

interface BarOverlaySlice {
    leftWidth: number;
    rightWidth: number;
}

interface ClassicBarLayout extends BarLayoutMetrics {
    fillHeight: number;
    fillWidth: number;
    height: number;
    width: number;
}

interface BarOverlay {
    blendMode: WiredFxBlendMode;
    layer: WiredFxBitmap;
}

interface BarAssets {
    background: WiredFxBitmap;
    bar: WiredFxBitmap;
    metallic: WiredFxBitmap | null;
    overlays: BarOverlay[];
}

interface ClassicBarPrebake {
    assets: BarAssets;
    backgroundPrebake: WiredFxBitmap;
    barEndPrebake: WiredFxBitmap | null;
    barPrebake: WiredFxBitmap | null;
    icon: WiredFxConfiguredIcon | null;
    iconLayout: WiredFxIconLayout;
    layout: ClassicBarLayout;
}

const CLASSIC_PROGRESS_BAR_ASSETS: BarAssetNames = {
    background: 'variablefx_classic_bar_background',
    bar: 'variablefx_classic_bar_fill',
    darkening: 'variablefx_classic_bar_darkening',
    lighting: 'variablefx_classic_bar_lighting',
    metallic: 'variablefx_classic_bar_metallic'
};

const CLASSIC_MINI_PROGRESS_BAR_ASSETS: BarAssetNames = {
    background: 'variablefx_classic_mini_bar_background',
    bar: 'variablefx_classic_mini_bar_fill',
    darkening: 'variablefx_classic_mini_bar_darkening',
    lighting: 'variablefx_classic_mini_bar_lighting',
    metallic: 'variablefx_classic_mini_bar_metallic'
};

const HEALTH_PROGRESS_BAR_ASSETS: BarAssetNames = {
    background: 'variablefx_health_bar_background',
    bar: 'variablefx_health_bar_fill',
    darkening: 'variablefx_health_bar_darkening',
    lighting: 'variablefx_health_bar_lighting',
    metallic: null
};

const BOSS_HEALTH_BAR_ASSETS: BarAssetNames = {
    background: 'variablefx_boss_health_bar_background',
    bar: 'variablefx_boss_health_bar_fill',
    darkening: 'variablefx_boss_health_bar_darkening',
    lighting: 'variablefx_boss_health_bar_lighting',
    metallic: 'variablefx_boss_health_bar_metallic'
};

const CLASSIC_LAYOUT_METRICS: BarLayoutMetrics = { fillX: 1, fillY: 1, sliceLeftWidth: 2, sliceRightWidth: 2 };
const BOSS_LAYOUT_METRICS: BarLayoutMetrics = { fillX: 4, fillY: 4, sliceLeftWidth: 2, sliceRightWidth: 2 };

const CLASSIC_OVERLAY_SLICE: BarOverlaySlice = { leftWidth: 3, rightWidth: 3 };
const HEALTH_OVERLAY_SLICE: BarOverlaySlice = { leftWidth: 1, rightWidth: 1 };
const BOSS_OVERLAY_SLICE: BarOverlaySlice = { leftWidth: 2, rightWidth: 2 };

export class WiredFxClassicProgressBar extends WiredFxBarRendererBase {
    private readonly assets: BarAssets;
    private readonly backgroundPrebake: WiredFxBitmap;
    private readonly barPrebake: WiredFxBitmap | null;
    private readonly barEndPrebake: WiredFxBitmap | null;
    private readonly icon: WiredFxConfiguredIcon | null;
    private readonly iconLayout: WiredFxIconLayout;
    private readonly layout: ClassicBarLayout;
    private barCache: WiredFxBitmap | null = null;
    private barEndCache: WiredFxBitmap | null = null;
    private barCacheArgb = -1;

    constructor(context: WiredFxRendererContext) {
        super(context);

        const prebake = getOrCreateWiredFxPrebake(context.config, () => this.createPrebake(context), this.prebakeScope);

        this.assets = prebake.assets;
        this.backgroundPrebake = prebake.backgroundPrebake;
        this.barEndPrebake = prebake.barEndPrebake;
        this.barPrebake = prebake.barPrebake;
        this.icon = prebake.icon;
        this.iconLayout = prebake.iconLayout;
        this.layout = prebake.layout;

        if (!this.barPrebake) {
            this.barCache = createWiredFxBitmap(this.iconLayout.frameWidth, this.iconLayout.frameHeight);
            this.barEndCache = createWiredFxBitmap(this.barEndWidthPx, this.layout.height);
        }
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

    protected get prebakeScope(): string {
        return 'classic_progress';
    }

    protected get assetNames(): BarAssetNames {
        return CLASSIC_PROGRESS_BAR_ASSETS;
    }

    protected get baseLayoutMetrics(): BarLayoutMetrics {
        return CLASSIC_LAYOUT_METRICS;
    }

    protected get iconContentYOffsetPx(): number {
        return 2;
    }

    protected get layerDescription(): string {
        return 'classic progress bar';
    }

    protected get overlaySlice(): BarOverlaySlice {
        return CLASSIC_OVERLAY_SLICE;
    }

    protected get barEndWidthPx(): number {
        return 2;
    }

    protected get barEndMinimumFillWidthPx(): number {
        return 4;
    }

    protected get barBodyIncludesEndWidth(): boolean {
        return true;
    }

    protected get barEndSourceRightPaddingPx(): number {
        return 1;
    }

    protected get barEndBaseSourceRightPaddingPx(): number {
        return this.barEndSourceRightPaddingPx;
    }

    protected get usesSeparateBarEndOverlaySource(): boolean {
        return false;
    }

    protected renderFrame(_now: number): void {
        const bitmap = this.mutableFrame.bitmapData;

        if (!bitmap) return;

        const composer = new WiredFxComposer(bitmap);
        const filled = this.calculateFilledPixelWidth();
        const { contentX, contentY } = this.iconLayout;

        composer.drawLayer(this.backgroundPrebake, 0, 0, 'normal', 255);

        if (filled > 0) {
            composer.drawLayer(this.resolveBarPrebakeOrCache(), 0, 0, 'normal', 255, this.resolveBarBodyClip(filled));

            if (filled >= this.barEndMinimumFillWidthPx) {
                composer.drawLayer(
                    this.resolveBarEndPrebakeOrCache(),
                    contentX + Math.trunc(this.layout.fillX) + filled - this.barEndWidthPx,
                    contentY,
                    'normal',
                    255,
                    this.resolveFillClip(this.layout, this.iconLayout)
                );
            }
        }

        this.drawIconOverlay(composer, this.iconLayout, this.icon);
    }

    protected drawIconOverlay(composer: WiredFxComposer, iconLayout: WiredFxIconLayout, icon: WiredFxConfiguredIcon | null): void {
        if (!icon) return;

        composer.drawLayer(icon.bitmapData, iconLayout.iconX, iconLayout.iconY, 'normal', 255);
    }

    protected resolveFrameWidth(width: string): number {
        switch (width) {
            case 'extra_small':
                return 29;
            case 'small':
                return 45;
            case 'medium':
                return 61;
            case 'large':
                return 77;
            case 'extra_large':
                return 93;
            default:
                return 61;
        }
    }

    protected resolveMetallicOverlays(darkening: WiredFxBitmap, lighting: WiredFxBitmap): BarOverlay[] {
        return [
            { blendMode: 'add', layer: lighting },
            { blendMode: 'multiply', layer: darkening },
            { blendMode: 'add', layer: lighting },
            { blendMode: 'multiply', layer: darkening }
        ];
    }

    protected resolveNormalOverlays(darkening: WiredFxBitmap, lighting: WiredFxBitmap): BarOverlay[] {
        return [
            { blendMode: 'multiply', layer: darkening },
            { blendMode: 'add', layer: lighting }
        ];
    }

    protected getLayer(name: string): WiredFxBitmap {
        const bitmap = this.context.assetProvider?.getBitmapData(name) ?? null;

        if (!bitmap) throw new Error(`Missing Variable FX ${this.layerDescription} layer '${name}'.`);

        return bitmap;
    }

    protected resolveIconOverlayLayout(layout: ClassicBarLayout, icon: WiredFxConfiguredIcon | null): WiredFxIconLayout {
        return resolveWiredFxBarIconLayout(layout.width, layout.height, icon, resolveWiredFxIconAlignment(this.context), this.iconContentYOffsetPx);
    }

    private createPrebake(context: WiredFxRendererContext): ClassicBarPrebake {
        const layout = this.resolveLayout(context.config.width);
        const assets = this.resolveAssets();
        const icon = resolveWiredFxConfiguredIcon(context);
        const iconLayout = this.resolveIconOverlayLayout(layout, icon);
        const paintColor = resolveWiredFxPaintColor(context.config.color, context.config.extra);
        const isDynamicPaint = isWiredFxDynamicPaintColor(context.config.color);
        const backgroundPrebake = createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
        const barPrebake = isDynamicPaint ? null : createWiredFxBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
        const barEndPrebake = isDynamicPaint ? null : createWiredFxBitmap(this.barEndWidthPx, layout.height);

        this.prebakeBackground(backgroundPrebake, assets, layout, iconLayout);

        if (barPrebake && barEndPrebake) this.drawBarBitmap(barPrebake, barEndPrebake, (0xff000000 | paintColor.rgb) >>> 0, assets, layout, iconLayout);

        return { assets, backgroundPrebake, barEndPrebake, barPrebake, icon, iconLayout, layout };
    }

    private prebakeBackground(bitmap: WiredFxBitmap, assets: BarAssets, layout: ClassicBarLayout, iconLayout: WiredFxIconLayout): void {
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        composer.drawThreeSlice(
            assets.background,
            resolveWiredFxBackgroundSliceLeftWidth(layout),
            resolveWiredFxBackgroundSliceRightWidth(layout),
            layout.width,
            iconLayout.contentX,
            iconLayout.contentY,
            'normal',
            255
        );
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

    private resolveDynamicBarCaches(): void {
        const argb = this.displayedFillArgb;

        if (this.barCacheArgb === argb) return;

        this.barCacheArgb = argb;
        this.drawBarBitmap(this.barCache, this.barEndCache, argb, this.assets, this.layout, this.iconLayout);
    }

    private drawBarBitmap(
        bar: WiredFxBitmap,
        barEnd: WiredFxBitmap,
        argb: number,
        assets: BarAssets,
        layout: ClassicBarLayout,
        iconLayout: WiredFxIconLayout
    ): void {
        const composer = new WiredFxComposer(bar);
        const { contentX, contentY } = iconLayout;

        composer.clear(0);
        composer.drawThreeSlice(
            assets.bar,
            layout.sliceLeftWidth,
            layout.sliceRightWidth,
            layout.fillWidth,
            contentX + Math.trunc(layout.fillX),
            contentY + Math.trunc(layout.fillY),
            'normal',
            255,
            this.resolveFillClip(layout, iconLayout),
            argb
        );

        if (assets.metallic) this.drawOverlayLayer(composer, assets.metallic, 'add', layout.fillWidth, contentX, contentY, layout);

        for (const overlay of assets.overlays) this.drawOverlayLayer(composer, overlay.layer, overlay.blendMode, layout.fillWidth, contentX, contentY, layout);

        this.drawBarEndBitmap(barEnd, bar, assets, layout, iconLayout);
    }

    /** The bar end is the right edge of the full bar, moved to wherever the fill currently stops. */
    private drawBarEndBitmap(barEnd: WiredFxBitmap, bar: WiredFxBitmap, assets: BarAssets, layout: ClassicBarLayout, iconLayout: WiredFxIconLayout): void {
        const composer = new WiredFxComposer(barEnd);
        const sourceY = iconLayout.contentY;
        let sourceX = iconLayout.contentX + Math.trunc(layout.width) - this.barEndSourceRightPaddingPx - this.barEndWidthPx;

        composer.clear(0);

        if (this.usesSeparateBarEndOverlaySource) {
            sourceX = iconLayout.contentX + Math.trunc(layout.width) - this.barEndBaseSourceRightPaddingPx - this.barEndWidthPx;
            composer.drawLayer(bar, -sourceX, -sourceY, 'normal', 255);

            if (assets.metallic) this.drawOverlayEndLayer(composer, assets.metallic, 'add', layout);

            for (const overlay of assets.overlays) this.drawOverlayEndLayer(composer, overlay.layer, overlay.blendMode, layout);

            return;
        }

        composer.drawLayer(bar, -sourceX, -sourceY, 'normal', 255);
    }

    private drawOverlayEndLayer(composer: WiredFxComposer, layer: WiredFxBitmap, blendMode: WiredFxBlendMode, layout: ClassicBarLayout): void {
        const offsetX = Math.trunc(layout.fillWidth) - this.barEndSourceRightPaddingPx - this.barEndWidthPx;

        composer.drawThreeSlice(layer, this.overlaySlice.leftWidth, this.overlaySlice.rightWidth, layout.fillWidth, -offsetX, layout.fillY, blendMode, 255);
    }

    private drawOverlayLayer(
        composer: WiredFxComposer,
        layer: WiredFxBitmap,
        blendMode: WiredFxBlendMode,
        width: number,
        contentX: number,
        contentY: number,
        layout: ClassicBarLayout
    ): void {
        if (width <= 0) return;

        const drawWidth = Math.min(Math.trunc(layout.fillWidth), width);

        composer.drawThreeSlice(
            layer,
            this.overlaySlice.leftWidth,
            this.overlaySlice.rightWidth,
            drawWidth,
            contentX + Math.trunc(layout.fillX),
            contentY + Math.trunc(layout.fillY),
            blendMode,
            255
        );
    }

    private resolveBarBodyClip(filled: number): WiredFxClipRect {
        const width = this.barBodyIncludesEndWidth ? filled : Math.max(0, filled - this.barEndWidthPx);

        return wiredFxClipRect(
            this.iconLayout.contentX + Math.trunc(this.layout.fillX),
            this.iconLayout.contentY + Math.trunc(this.layout.fillY),
            width,
            this.layout.fillHeight
        );
    }

    private resolveFillClip(layout: ClassicBarLayout, iconLayout: WiredFxIconLayout): WiredFxClipRect {
        return wiredFxClipRect(
            iconLayout.contentX + Math.trunc(layout.fillX),
            iconLayout.contentY + Math.trunc(layout.fillY),
            layout.fillWidth,
            layout.fillHeight
        );
    }

    private resolveAssets(): BarAssets {
        const paintColor = resolveWiredFxPaintColor(this.context.config.color, this.context.config.extra);
        const names = this.assetNames;
        const darkening = this.getLayer(names.darkening);
        const lighting = this.getLayer(names.lighting);
        const isMetallic = paintColor.isMetallic;

        return {
            background: this.getLayer(names.background),
            bar: this.getLayer(names.bar),
            metallic: isMetallic && names.metallic !== null ? this.getLayer(names.metallic) : null,
            overlays: isMetallic ? this.resolveMetallicOverlays(darkening, lighting) : this.resolveNormalOverlays(darkening, lighting)
        };
    }

    private resolveLayout(widthName: string): ClassicBarLayout {
        const background = this.context.assetProvider?.getBitmapData(this.assetNames.background) ?? null;
        const metrics = this.baseLayoutMetrics;
        const width = this.resolveFrameWidth(widthName);

        if (!background) throw new Error(`Missing Variable FX ${this.layerDescription} background layer for layout resolution.`);

        return {
            fillHeight: Math.max(1, background.height - Math.trunc(metrics.fillY) * 2),
            fillWidth: Math.max(0, width - Math.trunc(metrics.fillX) * 2),
            fillX: Math.trunc(metrics.fillX),
            fillY: Math.trunc(metrics.fillY),
            height: background.height,
            sliceLeftWidth: Math.trunc(metrics.sliceLeftWidth),
            sliceRightWidth: Math.trunc(metrics.sliceRightWidth),
            width
        };
    }
}

export class WiredFxClassicMiniProgressBar extends WiredFxClassicProgressBar {
    protected get prebakeScope(): string {
        return 'classic_mini_progress';
    }

    protected get assetNames(): BarAssetNames {
        return CLASSIC_MINI_PROGRESS_BAR_ASSETS;
    }

    protected get layerDescription(): string {
        return 'classic mini progress bar';
    }
}

export class WiredFxHealthProgressBar extends WiredFxClassicProgressBar {
    protected get prebakeScope(): string {
        return 'health_progress';
    }

    protected get assetNames(): BarAssetNames {
        return HEALTH_PROGRESS_BAR_ASSETS;
    }

    protected get layerDescription(): string {
        return 'health progress bar';
    }

    protected get overlaySlice(): BarOverlaySlice {
        return HEALTH_OVERLAY_SLICE;
    }

    protected get barEndWidthPx(): number {
        return 1;
    }

    protected get barEndMinimumFillWidthPx(): number {
        return 1;
    }

    protected get barBodyIncludesEndWidth(): boolean {
        return false;
    }

    protected get barEndSourceRightPaddingPx(): number {
        return 0;
    }

    protected get barEndBaseSourceRightPaddingPx(): number {
        return 1;
    }

    protected get usesSeparateBarEndOverlaySource(): boolean {
        return true;
    }

    protected resolveFrameWidth(width: string): number {
        switch (width) {
            case 'small':
                return 32;
            case 'medium':
                return 48;
            case 'large':
                return 64;
            default:
                return 48;
        }
    }
}

export class WiredFxBossHealthBar extends WiredFxClassicProgressBar {
    protected get prebakeScope(): string {
        return 'boss_health';
    }

    protected get assetNames(): BarAssetNames {
        return BOSS_HEALTH_BAR_ASSETS;
    }

    protected get baseLayoutMetrics(): BarLayoutMetrics {
        return BOSS_LAYOUT_METRICS;
    }

    protected get layerDescription(): string {
        return 'boss health bar';
    }

    protected get overlaySlice(): BarOverlaySlice {
        return BOSS_OVERLAY_SLICE;
    }

    protected resolveFrameWidth(width: string): number {
        switch (width) {
            case 'large':
                return 100;
            case 'extra_large':
                return 150;
            case 'big_mahoosive_chonky':
                return 200;
            default:
                return 150;
        }
    }

    protected resolveIconOverlayLayout(layout: ClassicBarLayout, icon: WiredFxConfiguredIcon | null): WiredFxIconLayout {
        const alignment = resolveWiredFxIconAlignment(this.context);

        if (alignment === 'left') return super.resolveIconOverlayLayout(layout, icon);

        return resolveWiredFxBarIconLayout(Math.trunc(layout.width), Math.trunc(layout.height), icon, alignment, 0);
    }

    protected drawIconOverlay(composer: WiredFxComposer, iconLayout: WiredFxIconLayout, icon: WiredFxConfiguredIcon | null): void {
        if (!icon) return;

        for (const placement of iconLayout.placements) composer.drawLayer(icon.bitmapData, placement.x, placement.y, 'normal', 255);
    }
}
