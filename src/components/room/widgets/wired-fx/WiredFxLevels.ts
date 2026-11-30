import { createWiredFxBitmap, WiredFxBitmap } from './WiredFxAssets';
import { WiredFxClassicMiniProgressBar } from './WiredFxClassicBars';
import { readWiredFxExtra, resolveWiredFxPaintColor, resolveWiredFxTargetPaintColor } from './WiredFxColor';
import { WiredFxComposer } from './WiredFxComposer';
import { asInt, LevelBadgePainter, LevelBadgeRender, LevelDetailsNumberPainter, LevelDetailsNumberProgress, LevelNumberRenderPlan, LevelProgressPathAnimator, LevelProgressPathSample } from './WiredFxLevelParts';
import { getOrCreateWiredFxPrebake, WiredFxConfigData, WiredFxFrame, WiredFxRenderer, WiredFxRendererContext } from './WiredFxRenderer';
import { createWiredFxRenderer } from './WiredFxRendererRegistry';

/** Ports of AIR LevelWithProgressRenderer (renderer id 20) and LevelDetailsRenderer (renderer id 21). */
const MAX_SHARED_BACKGROUND_PREBAKE_DIGITS = 5;
const CLASSIC_MINI_PROGRESS_RENDERER_ID = 1;

const requireLayer = (context: WiredFxRendererContext, name: string, label: string): WiredFxBitmap => {
    const bitmap = context.assetProvider?.getBitmapData(name) ?? null;

    if (!bitmap) throw new Error(`Missing Variable FX ${label} layer '${name}'.`);

    return bitmap;
};

const formatRgbHex = (rgb: number): string => `#${(rgb & 0xffffff).toString(16).padStart(6, '0')}`;

/** A level bar in DYNAMIC_LEVELLING hands its current level colour to the progress bar as a delegated colour. */
const progressRendererColor = (context: WiredFxRendererContext): string => (context.config.color === 'DYNAMIC_LEVELLING' ? 'DYNAMIC_DELEGATED' : context.config.color);

const resolveLevelProgressSample = (context: WiredFxRendererContext): LevelProgressPathSample => {
    const level = Number(readWiredFxExtra(context.status.extra, 'current_level'));
    const maxLevel = Number(readWiredFxExtra(context.status.extra, 'max_level'));
    const isMaxed = (readWiredFxExtra(context.status.extra, 'is_maxed') ?? '').toLowerCase() === 'true';
    const progress = LevelProgressPathAnimator.resolveSampleProgress(context.progress, context.status.value, context.effectiveMinValue, context.effectiveMaxValue, isMaxed);

    return new LevelProgressPathSample(level, progress, isMaxed, Number.isFinite(maxLevel) ? maxLevel : null);
};

const createDisplayedLevelStatusExtra = (context: WiredFxRendererContext, displayedLevel: number): Record<string, string> => {
    const extra: Record<string, string> = {};
    const maxLevel = readWiredFxExtra(context.status.extra, 'max_level');
    const isMaxed = readWiredFxExtra(context.status.extra, 'is_maxed');
    const delegatedColor = readWiredFxExtra(context.status.extra, 'delegated_color');

    if (maxLevel !== null) extra.max_level = maxLevel;
    if (isMaxed !== null) extra.is_maxed = isMaxed;

    extra.current_level = String(displayedLevel);

    if (delegatedColor !== null) extra.delegated_color = delegatedColor;

    return extra;
};

const resolveDisplayedFrameArgb = (context: WiredFxRendererContext, levelProgress: LevelProgressPathAnimator): number => {
    const paint = resolveWiredFxTargetPaintColor(context.config.color, context.config.extra, levelProgress.displayedProgress, createDisplayedLevelStatusExtra(context, levelProgress.displayedLevel));

    return (0xff000000 | paint.rgb) >>> 0;
};

const createProgressRendererStatusExtra = (progressConfig: WiredFxConfigData, context: WiredFxRendererContext, frameArgb: number): Record<string, string> => {
    if (progressConfig.color === 'DYNAMIC_DELEGATED') return { delegated_color: formatRgbHex(frameArgb & 0xffffff) };

    const delegatedColor = progressConfig.color === 'DYNAMIC_TEAM_COLOR' ? readWiredFxExtra(context.status.extra, 'delegated_color') : null;

    return delegatedColor === null ? {} : { delegated_color: delegatedColor };
};

/** The progress bar is always told it is initializing, so it snaps; the level path does the animating. */
const createProgressRendererContext = (context: WiredFxRendererContext, progressConfig: WiredFxConfigData, levelProgress: LevelProgressPathAnimator): WiredFxRendererContext => {
    const progress = levelProgress.displayedProgress;

    return {
        assetProvider: context.assetProvider,
        config: progressConfig,
        status: { value: progress, extra: createProgressRendererStatusExtra(progressConfig, context, resolveDisplayedFrameArgb(context, levelProgress)), isInitialize: true },
        effectiveMinValue: 0,
        effectiveMaxValue: 1,
        progress
    };
};

/** Keeps the tinted badge until the digit count or the level colour changes. */
class LevelBadgeRenderCache {
    private render: LevelBadgeRender | null = null;
    private key = '';

    constructor(private readonly painter: LevelBadgePainter) {}

    get(digitCount: number, argb: number): LevelBadgeRender {
        const key = `${digitCount}:${argb}`;

        if (this.render && this.key === key) return this.render;

        this.render = this.painter.createBadgeRender(digitCount, argb);
        this.key = key;

        return this.render;
    }
}

class LevelWithProgressConfigPrebake {
    private progressRendererConfig: WiredFxConfigData | null = null;

    constructor(readonly badgePainter: LevelBadgePainter) {}

    getOrCreateProgressRendererConfig(create: () => WiredFxConfigData): WiredFxConfigData {
        if (!this.progressRendererConfig) this.progressRendererConfig = create();

        return this.progressRendererConfig;
    }
}

const LEVEL_WITH_PROGRESS_FRAME_HEIGHT = 21;
const LEVEL_WITH_PROGRESS_BAR_OVERLAP_WIDTH = 3;

const LEVEL_WITH_PROGRESS_ASSETS = {
    background: 'variablefx_level_with_progress_background',
    darkening: 'variablefx_level_with_progress_darkening',
    darkeningMetallic: 'variablefx_level_with_progress_darkening_metallic',
    frame: 'variablefx_level_with_progress_frame',
    lighting: 'variablefx_level_with_progress_lighting',
    lightingMetallic: 'variablefx_level_with_progress_lighting_metallic',
    numbers: 'variablefx_numbers_large'
};

/** A level badge with any progress bar renderer (config extra "sub_renderer") attached to its right. */
export class WiredFxLevelWithProgress implements WiredFxRenderer {
    readonly frame = new WiredFxFrame();
    private context: WiredFxRendererContext;
    private readonly levelProgress = new LevelProgressPathAnimator();
    private levelInitialized = false;
    private readonly prebake: LevelWithProgressConfigPrebake;
    private readonly badgeRenders: LevelBadgeRenderCache;
    private progressRenderer: WiredFxRenderer | null = null;
    private progressRendererConfig: WiredFxConfigData | null = null;
    private renderedSignature = '';

    constructor(context: WiredFxRendererContext) {
        this.context = context;
        this.prebake = getOrCreateWiredFxPrebake(context.config, () => this.createPrebake(context), 'level_with_progress');
        this.badgeRenders = new LevelBadgeRenderCache(this.prebake.badgePainter);
        this.initializeProgressRenderer(context);
    }

    updateData(context: WiredFxRendererContext, now: number): void {
        this.context = context;
        this.updateLevelProgressTarget(context, now);
        this.updateProgressRendererData(context, now);
    }

    needsUpdate(now: number): boolean {
        return this.levelProgress.needsUpdate(this.levelProgressPathPixelScale) || (this.progressRenderer !== null && this.progressRenderer.needsUpdate(now)) || this.hasRenderChange();
    }

    update(now: number): boolean {
        if (this.levelProgress.update(now)) this.updateProgressRendererData(this.context, now);

        const progressUpdated = this.progressRenderer !== null && this.progressRenderer.update(now);

        if (!progressUpdated && !this.hasRenderChange()) return false;

        this.ensureFrameBitmap();
        this.renderFrame();
        this.renderedSignature = this.createRenderedSignature();
        this.frame.updateId++;

        return true;
    }

    private get levelText(): string {
        return String(this.levelProgress.displayedLevel);
    }

    private get digitCount(): number {
        return Math.max(1, this.levelText.length);
    }

    private get badgeWidth(): number {
        return this.prebake.badgePainter.resolveFrameWidth(this.digitCount);
    }

    private get frameWidth(): number {
        const progressWidth = this.progressRenderer?.frame.width ?? 0;

        return progressWidth <= 0 ? this.badgeWidth : this.progressX + progressWidth;
    }

    private get frameHeight(): number {
        return Math.max(LEVEL_WITH_PROGRESS_FRAME_HEIGHT, this.progressRenderer?.frame.height ?? 0);
    }

    private get progressX(): number {
        return Math.max(0, this.badgeWidth - LEVEL_WITH_PROGRESS_BAR_OVERLAP_WIDTH);
    }

    private get progressY(): number {
        const progressHeight = this.progressRenderer?.frame.height ?? 0;

        return progressHeight <= 0 ? 0 : Math.max(0, Math.trunc((this.frameHeight - progressHeight) / 2));
    }

    private get levelProgressPathPixelScale(): number {
        return Math.max(1, this.progressRenderer === null ? this.badgeWidth : this.progressRenderer.frame.width);
    }

    private get displayedFrameArgb(): number {
        return resolveDisplayedFrameArgb(this.context, this.levelProgress);
    }

    private createPrebake(context: WiredFxRendererContext): LevelWithProgressConfigPrebake {
        const metallic = resolveWiredFxPaintColor(context.config.color, context.config.extra).isMetallic;
        const layer = (name: string) => requireLayer(context, name, 'level with progress');
        const painter = new LevelBadgePainter(
            {
                background: layer(LEVEL_WITH_PROGRESS_ASSETS.background),
                darkening: layer(metallic ? LEVEL_WITH_PROGRESS_ASSETS.darkeningMetallic : LEVEL_WITH_PROGRESS_ASSETS.darkening),
                frame: layer(LEVEL_WITH_PROGRESS_ASSETS.frame),
                lighting: layer(metallic ? LEVEL_WITH_PROGRESS_ASSETS.lightingMetallic : LEVEL_WITH_PROGRESS_ASSETS.lighting),
                numbers: layer(LEVEL_WITH_PROGRESS_ASSETS.numbers)
            },
            { height: LEVEL_WITH_PROGRESS_FRAME_HEIGHT, width: LEVEL_WITH_PROGRESS_FRAME_HEIGHT, x: 0, y: 0 }
        );

        return new LevelWithProgressConfigPrebake(painter);
    }

    private ensureFrameBitmap(): void {
        if (this.frame.bitmapData && this.frame.width === this.frameWidth && this.frame.height === this.frameHeight) return;

        const bitmap = createWiredFxBitmap(this.frameWidth, this.frameHeight);

        this.frame.bitmapData = bitmap;
        this.frame.width = bitmap.width;
        this.frame.height = bitmap.height;
        this.renderedSignature = '';
    }

    private renderFrame(): void {
        if (!this.frame.bitmapData) return;

        const composer = new WiredFxComposer(this.frame.bitmapData);
        const progressBitmap = this.progressRenderer?.frame.bitmapData ?? null;
        const badge = this.badgeRenders.get(this.digitCount, this.displayedFrameArgb);

        composer.clear(0);

        if (progressBitmap) composer.drawLayer(progressBitmap, this.progressX, this.progressY, 'normal', 255);

        this.prebake.badgePainter.drawBadge(composer, badge, this.levelText, 0, 0);
    }

    private createRenderedSignature(): string {
        return `${this.frameWidth}x${this.frameHeight}:${this.levelProgress.displayedLevel}:${this.displayedFrameArgb}`;
    }

    private hasRenderChange(): boolean {
        return !this.frame.bitmapData || this.frame.width !== this.frameWidth || this.frame.height !== this.frameHeight || this.createRenderedSignature() !== this.renderedSignature;
    }

    private initializeProgressRenderer(context: WiredFxRendererContext): void {
        const subRendererId = this.resolveSubRendererId(context);

        if (subRendererId === null || subRendererId === context.config.rendererId) return;

        const progressConfig = this.prebake.getOrCreateProgressRendererConfig(() => ({
            rendererId: subRendererId,
            color: progressRendererColor(context),
            width: context.config.width,
            extra: context.config.extra
        }));
        const renderer = createWiredFxRenderer(createProgressRendererContext(context, progressConfig, this.levelProgress));

        if (!renderer) return;

        this.progressRendererConfig = progressConfig;
        this.progressRenderer = renderer;
    }

    private updateProgressRendererData(context: WiredFxRendererContext, now: number): void {
        if (this.progressRenderer) this.progressRenderer.updateData(createProgressRendererContext(context, this.progressRendererConfig, this.levelProgress), now);
    }

    private resolveSubRendererId(context: WiredFxRendererContext): number | null {
        const text = readWiredFxExtra(context.config.extra, 'sub_renderer');

        if (text === null || text.length === 0) return null;

        const value = Number(text);

        return Number.isFinite(value) ? asInt(value) : null;
    }

    private updateLevelProgressTarget(context: WiredFxRendererContext, now: number): void {
        const sample = resolveLevelProgressSample(context);

        if (!this.levelInitialized || context.status.isInitialize) {
            this.levelProgress.snapTo(sample, now);
            this.levelInitialized = true;

            return;
        }

        this.levelProgress.setTarget(sample, now);
    }
}

const LEVEL_DETAILS_BADGE_X = 5;
const LEVEL_DETAILS_BADGE_Y = 4;
const LEVEL_DETAILS_BADGE_SOURCE_SIZE = 21;
const LEVEL_DETAILS_BAR_SPACING_X = 3;
const LEVEL_DETAILS_BAR_Y = 19;
const LEVEL_DETAILS_NUMBER_Y = 7;
const LEVEL_DETAILS_RIGHT_PADDING = 6;
const LEVEL_DETAILS_FRAME_HEIGHT = 29;
const LEVEL_DETAILS_BACKGROUND_SLICE_LEFT_WIDTH = 29;
const LEVEL_DETAILS_BACKGROUND_SLICE_RIGHT_WIDTH = 6;

const LEVEL_DETAILS_ASSETS = {
    background: 'variablefx_level_details_background',
    darkening: 'variablefx_level_details_darkening',
    darkeningMetallic: 'variablefx_level_details_darkening_metallic',
    frame: 'variablefx_level_details_frame',
    lighting: 'variablefx_level_details_lighting',
    lightingMetallic: 'variablefx_level_details_lighting_metallic',
    numbers: 'variablefx_numbers_large',
    smallNumbers: 'variablefx_numbers_small'
};

const classicMiniProgressFrameWidth = (width: string): number => ({ extra_small: 29, small: 45, medium: 61, large: 77, extra_large: 93 })[width] ?? 61;

class LevelDetailsConfigPrebake {
    private readonly backgroundPrebakes = new Map<number, WiredFxBitmap>();
    private progressRendererConfig: WiredFxConfigData | null = null;

    constructor(
        private readonly background: WiredFxBitmap,
        readonly badgePainter: LevelBadgePainter,
        readonly numberPainter: LevelDetailsNumberPainter
    ) {}

    /** Shared per digit count, so the first frame width seen for a digit count is the one kept. */
    getBackgroundPrebake(digitCount: number, frameWidth: number): WiredFxBitmap {
        const digits = Math.max(1, digitCount);
        const width = Math.max(1, frameWidth);

        if (digits > MAX_SHARED_BACKGROUND_PREBAKE_DIGITS) return this.createBackgroundPrebake(width);

        let bitmap = this.backgroundPrebakes.get(digits);

        if (!bitmap) {
            bitmap = this.createBackgroundPrebake(width);
            this.backgroundPrebakes.set(digits, bitmap);
        }

        return bitmap;
    }

    getOrCreateProgressRendererConfig(create: () => WiredFxConfigData): WiredFxConfigData {
        if (!this.progressRendererConfig) this.progressRendererConfig = create();

        return this.progressRendererConfig;
    }

    private createBackgroundPrebake(width: number): WiredFxBitmap {
        const bitmap = createWiredFxBitmap(width, LEVEL_DETAILS_FRAME_HEIGHT);
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        composer.drawThreeSlice(this.background, LEVEL_DETAILS_BACKGROUND_SLICE_LEFT_WIDTH, LEVEL_DETAILS_BACKGROUND_SLICE_RIGHT_WIDTH, width, 0, 0, 'normal', 255);

        return bitmap;
    }
}

/** A level badge, a classic mini progress bar and the "value/max" numbers above the bar. */
export class WiredFxLevelDetails implements WiredFxRenderer {
    readonly frame = new WiredFxFrame();
    private context: WiredFxRendererContext;
    private readonly levelProgress = new LevelProgressPathAnimator();
    private levelInitialized = false;
    private readonly numberProgress = new LevelDetailsNumberProgress();
    private readonly prebake: LevelDetailsConfigPrebake;
    private readonly badgeRenders: LevelBadgeRenderCache;
    private readonly progressRendererConfig: WiredFxConfigData;
    private readonly progressRenderer: WiredFxRenderer;
    private lastRenderedNumberKey = '';
    private renderedSignature = '';

    constructor(context: WiredFxRendererContext) {
        this.context = context;
        this.prebake = getOrCreateWiredFxPrebake(context.config, () => this.createPrebake(context), 'level_details');
        this.badgeRenders = new LevelBadgeRenderCache(this.prebake.badgePainter);
        this.progressRendererConfig = this.prebake.getOrCreateProgressRendererConfig(() => this.createProgressRendererConfig(context));
        this.progressRenderer = new WiredFxClassicMiniProgressBar(createProgressRendererContext(context, this.progressRendererConfig, this.levelProgress));
    }

    updateData(context: WiredFxRendererContext, now: number): void {
        this.context = context;

        const sample = resolveLevelProgressSample(context);

        this.updateLevelProgressTarget(context, sample, now);
        this.updateNumberProgressTarget(context, sample);
        this.updateProgressRendererData(context, now);
    }

    needsUpdate(now: number): boolean {
        return this.levelProgress.needsUpdate(this.levelProgressPathPixelScale) || this.progressRenderer.needsUpdate(now) || this.hasRenderChange() || this.hasFinalNumberRenderChange();
    }

    update(now: number): boolean {
        if (this.levelProgress.update(now)) this.updateProgressRendererData(this.context, now);

        const progressUpdated = this.progressRenderer.update(now);

        if (!progressUpdated && !this.hasRenderChange() && !this.hasFinalNumberRenderChange()) return false;

        this.ensureFrameBitmap();
        this.renderFrame();
        this.renderedSignature = this.createRenderedSignature();
        this.frame.updateId++;

        return true;
    }

    private get levelText(): string {
        return String(this.levelProgress.displayedLevel);
    }

    private get digitCount(): number {
        return Math.max(1, this.levelText.length);
    }

    private get badgeWidth(): number {
        return this.prebake.badgePainter.resolveFrameWidth(this.digitCount);
    }

    private get progressX(): number {
        return LEVEL_DETAILS_BADGE_X + this.badgeWidth + LEVEL_DETAILS_BAR_SPACING_X;
    }

    private get progressFrameWidth(): number {
        return this.progressRenderer.frame.width > 0 ? this.progressRenderer.frame.width : classicMiniProgressFrameWidth(this.context.config.width);
    }

    private get frameWidth(): number {
        return this.progressX + this.progressFrameWidth + LEVEL_DETAILS_RIGHT_PADDING;
    }

    private get frameHeight(): number {
        return LEVEL_DETAILS_FRAME_HEIGHT;
    }

    private get levelProgressPathPixelScale(): number {
        return Math.max(1, this.progressFrameWidth);
    }

    private get displayedFrameArgb(): number {
        return resolveDisplayedFrameArgb(this.context, this.levelProgress);
    }

    private createPrebake(context: WiredFxRendererContext): LevelDetailsConfigPrebake {
        const metallic = resolveWiredFxPaintColor(context.config.color, context.config.extra).isMetallic;
        const layer = (name: string) => requireLayer(context, name, 'level details');
        const background = layer(LEVEL_DETAILS_ASSETS.background);
        const painter = new LevelBadgePainter(
            {
                background: null,
                darkening: layer(metallic ? LEVEL_DETAILS_ASSETS.darkeningMetallic : LEVEL_DETAILS_ASSETS.darkening),
                frame: layer(LEVEL_DETAILS_ASSETS.frame),
                lighting: layer(metallic ? LEVEL_DETAILS_ASSETS.lightingMetallic : LEVEL_DETAILS_ASSETS.lighting),
                numbers: layer(LEVEL_DETAILS_ASSETS.numbers)
            },
            { height: LEVEL_DETAILS_BADGE_SOURCE_SIZE, width: LEVEL_DETAILS_BADGE_SOURCE_SIZE, x: LEVEL_DETAILS_BADGE_X, y: LEVEL_DETAILS_BADGE_Y }
        );

        return new LevelDetailsConfigPrebake(background, painter, new LevelDetailsNumberPainter(layer(LEVEL_DETAILS_ASSETS.smallNumbers)));
    }

    private createProgressRendererConfig(context: WiredFxRendererContext): WiredFxConfigData {
        const extra: Record<string, string> = {};
        const color = readWiredFxExtra(context.config.extra, 'color');
        const metallic = readWiredFxExtra(context.config.extra, 'metallic');

        if (color !== null) extra.color = color;
        if (metallic !== null) extra.metallic = metallic;

        return { rendererId: CLASSIC_MINI_PROGRESS_RENDERER_ID, color: progressRendererColor(context), width: context.config.width, extra };
    }

    private ensureFrameBitmap(): void {
        if (this.frame.bitmapData && this.frame.width === this.frameWidth && this.frame.height === this.frameHeight) return;

        const bitmap = createWiredFxBitmap(this.frameWidth, this.frameHeight);

        this.frame.bitmapData = bitmap;
        this.frame.width = bitmap.width;
        this.frame.height = bitmap.height;
        this.renderedSignature = '';
    }

    private renderFrame(): void {
        if (!this.frame.bitmapData) return;

        const composer = new WiredFxComposer(this.frame.bitmapData);
        const background = this.prebake.getBackgroundPrebake(this.digitCount, this.frameWidth);
        const progressBitmap = this.progressRenderer.frame.bitmapData;
        const badge = this.badgeRenders.get(this.digitCount, this.displayedFrameArgb);
        const numberPlan = this.createCurrentNumberRenderPlan();

        composer.clear(0);
        composer.drawLayer(background, 0, 0, 'normal', 255);

        if (progressBitmap) composer.drawLayer(progressBitmap, this.progressX, LEVEL_DETAILS_BAR_Y, 'normal', 255);

        this.prebake.numberPainter.draw(composer, numberPlan, this.resolveNumberX(numberPlan), LEVEL_DETAILS_NUMBER_Y);
        this.prebake.badgePainter.drawBadge(composer, badge, this.levelText, LEVEL_DETAILS_BADGE_X, LEVEL_DETAILS_BADGE_Y);
        this.lastRenderedNumberKey = numberPlan.key;
    }

    private createRenderedSignature(): string {
        return `${this.frameWidth}x${this.frameHeight}:${this.levelProgress.displayedLevel}:${this.displayedFrameArgb}`;
    }

    private hasRenderChange(): boolean {
        return !this.frame.bitmapData || this.frame.width !== this.frameWidth || this.frame.height !== this.frameHeight || this.createRenderedSignature() !== this.renderedSignature;
    }

    /** While the path moves the numbers only redraw with the bar; once it arrives they must show the exact target. */
    private hasFinalNumberRenderChange(): boolean {
        return this.numberProgress.isAtTarget(this.levelProgress.displayedPath) && this.createCurrentNumberRenderPlan().key !== this.lastRenderedNumberKey;
    }

    private createCurrentNumberRenderPlan(): LevelNumberRenderPlan {
        const display = this.numberProgress.resolveDisplay(this.levelProgress.displayedPath);

        return this.prebake.numberPainter.createRenderPlan(display.currentText, display.maxText, this.progressFrameWidth);
    }

    private resolveNumberX(plan: LevelNumberRenderPlan): number {
        return this.progressX + Math.trunc((this.progressFrameWidth - plan.width) / 2);
    }

    private updateProgressRendererData(context: WiredFxRendererContext, now: number): void {
        this.progressRenderer.updateData(createProgressRendererContext(context, this.progressRendererConfig, this.levelProgress), now);
    }

    private updateLevelProgressTarget(context: WiredFxRendererContext, sample: LevelProgressPathSample, now: number): void {
        if (!this.levelInitialized || context.status.isInitialize) {
            this.levelProgress.snapTo(sample, now);
            this.levelInitialized = true;

            return;
        }

        this.levelProgress.setTarget(sample, now);
    }

    private updateNumberProgressTarget(context: WiredFxRendererContext, sample: LevelProgressPathSample): void {
        const target = { maxValue: context.effectiveMaxValue, pathSample: sample, value: Math.min(context.effectiveMaxValue, context.status.value) };

        if (context.status.isInitialize) {
            this.numberProgress.snapTo(target);

            return;
        }

        this.numberProgress.setTarget(target, this.levelProgress.displayedPath);
    }
}
