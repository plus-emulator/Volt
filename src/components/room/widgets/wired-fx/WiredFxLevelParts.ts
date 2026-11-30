import { createWiredFxBitmap, WiredFxBitmap } from './WiredFxAssets';
import { WiredBarScalar } from './WiredBarScalar';
import { wiredFxClipRect, WiredFxComposer } from './WiredFxComposer';

/** Ports of the AIR level renderer helpers: LevelProgressPathSample, LevelProgressPathAnimator, LevelDetailsNumberProgress, LevelBadgePainter and LevelDetailsNumberPainter. */
const PATH_EPSILON = 0.000001;
const NUMBER_PATH_EPSILON = 0.0001;
const ELLIPSIS = '...';

/** AS3 int(): ToInt32, so NaN and Infinity become 0. */
export const asInt = (value: unknown): number => Number(value) | 0;

export class LevelProgressPathSample {
    readonly level: number;
    readonly progress: number;
    readonly isMaxed: boolean;
    readonly maxLevel: number | null;

    constructor(level: number, progress: number, isMaxed: boolean, maxLevel: number | null) {
        this.level = !Number.isFinite(level) || level < 0 ? 0 : asInt(level);
        this.progress = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
        this.isMaxed = isMaxed;
        this.maxLevel = LevelProgressPathSample.normalizeMaxLevel(maxLevel);
    }

    static normalize(sample: LevelProgressPathSample): LevelProgressPathSample {
        return new LevelProgressPathSample(sample.level, sample.progress, sample.isMaxed, sample.maxLevel);
    }

    private static normalizeMaxLevel(maxLevel: number | null): number | null {
        const value = Number(maxLevel);

        return maxLevel === null || maxLevel === undefined || !Number.isFinite(value) || value < 0 ? null : asInt(value);
    }
}

export interface LevelProgressDisplay {
    level: number;
    progress: number;
}

/** Animates "level + progress" as one number, so a level up runs the bar to the end, wraps and fills again. */
export class LevelProgressPathAnimator {
    private readonly path = new WiredBarScalar(0.000008, 0.02, 0.0001, 0.000006);
    private targetSample = new LevelProgressPathSample(0, 0, false, null);

    static resolveSampleProgress(progress: number, value: number, minValue: number, maxValue: number, isMaxed: boolean): number {
        if (isMaxed && Number.isFinite(value) && Number.isFinite(minValue) && Number.isFinite(maxValue) && minValue === maxValue && value >= maxValue) return 1;

        return progress;
    }

    static resolveDisplay(path: number, sample: LevelProgressPathSample): LevelProgressDisplay {
        const target = LevelProgressPathSample.normalize(sample);

        if (Math.abs(path - LevelProgressPathAnimator.resolvePath(target)) <= PATH_EPSILON) return { level: target.level, progress: target.progress };

        const clamped = Number.isFinite(path) ? Math.max(0, path) : 0;
        const level = Math.floor(clamped);
        const fraction = clamped - level;

        if (fraction <= PATH_EPSILON) return { level, progress: 0 };
        if (1 - fraction <= PATH_EPSILON) return { level: level + 1, progress: 0 };

        return { level, progress: fraction };
    }

    static resolvePath(sample: LevelProgressPathSample): number {
        const target = LevelProgressPathSample.normalize(sample);

        return target.isMaxed && target.progress >= 1 ? target.level : target.level + target.progress;
    }

    get displayedLevel(): number {
        return this.displayed.level;
    }

    get displayedProgress(): number {
        return this.displayed.progress;
    }

    get displayedPath(): number {
        return this.path.value;
    }

    get target(): LevelProgressPathSample {
        return this.targetSample;
    }

    snapTo(sample: LevelProgressPathSample, now: number): void {
        this.targetSample = LevelProgressPathSample.normalize(sample);
        this.path.snap(LevelProgressPathAnimator.resolvePath(this.targetSample), now);
    }

    setTarget(sample: LevelProgressPathSample, now: number): void {
        this.targetSample = LevelProgressPathSample.normalize(sample);
        this.path.setTarget(LevelProgressPathAnimator.resolvePath(this.targetSample), now);
    }

    needsUpdate(pixelScale: number): boolean {
        return this.path.needsUpdate(pixelScale);
    }

    update(now: number): boolean {
        const previous = this.path.value;

        this.path.update(now);

        return this.path.value !== previous;
    }

    private get displayed(): LevelProgressDisplay {
        return LevelProgressPathAnimator.resolveDisplay(this.path.value, this.targetSample);
    }
}

export interface LevelNumberTarget {
    maxValue: number;
    pathSample: LevelProgressPathSample;
    value: number;
}

export interface LevelNumberDisplay {
    currentText: string;
    maxText: string;
}

const normalizeNumber = (value: unknown): number => {
    const number = Number(value);

    return Number.isFinite(number) ? Math.max(0, asInt(number)) : 0;
};

const formatNumber = (value: unknown): string => String(normalizeNumber(value));

const normalizePath = (path: number): number => (Number.isFinite(path) ? Math.max(0, path) : 0);

/** Counts the "value/max" text along the animated level path, showing "..." for the max while passing through levels. */
export class LevelDetailsNumberProgress {
    private initialized = false;
    private sourceMaxText = '0';
    private sourcePath = 0;
    private sourceValue = 0;
    private targetData: LevelNumberTarget = { maxValue: 0, pathSample: null, value: 0 };
    private targetMaxText = '0';
    private targetPath = 0;
    private targetValue = 0;

    snapTo(target: LevelNumberTarget): void {
        this.applyTarget(target);
        this.sourcePath = this.targetPath;
        this.sourceValue = this.targetValue;
        this.sourceMaxText = this.targetMaxText;
        this.initialized = true;
    }

    setTarget(target: LevelNumberTarget, displayedPath: number): void {
        if (!this.initialized) {
            this.snapTo(target);

            return;
        }

        const display = this.resolveDisplay(displayedPath);

        this.sourcePath = normalizePath(displayedPath);
        this.sourceValue = normalizeNumber(display.currentText);
        this.sourceMaxText = display.maxText;
        this.applyTarget(target);
    }

    resolveDisplay(displayedPath: number): LevelNumberDisplay {
        const path = normalizePath(displayedPath);

        return { currentText: formatNumber(this.resolveCurrentValue(path)), maxText: this.resolveMaxText(path) };
    }

    isAtTarget(displayedPath: number): boolean {
        return Math.abs(normalizePath(displayedPath) - this.targetPath) <= NUMBER_PATH_EPSILON;
    }

    private applyTarget(target: LevelNumberTarget): void {
        this.targetData = { maxValue: normalizeNumber(target.maxValue), pathSample: target.pathSample, value: normalizeNumber(target.value) };
        this.targetPath = LevelProgressPathAnimator.resolvePath(this.targetData.pathSample);
        this.targetValue = this.targetData.value;
        this.targetMaxText = formatNumber(this.targetData.maxValue);
    }

    private resolveCurrentValue(path: number): number {
        const distance = this.targetPath - this.sourcePath;

        if (Math.abs(distance) <= NUMBER_PATH_EPSILON) return this.targetValue;

        const ratio = Math.max(0, Math.min(1, (path - this.sourcePath) / distance));

        if (ratio >= 0.9999) return this.targetValue;
        if (ratio <= 0.0001) return this.sourceValue;

        return asInt(this.sourceValue + (this.targetValue - this.sourceValue) * ratio);
    }

    private resolveMaxText(path: number): string {
        const distance = this.targetPath - this.sourcePath;

        if (Math.abs(distance) <= NUMBER_PATH_EPSILON) return this.targetMaxText;

        return distance > 0 ? this.resolveForwardMaxText(path) : this.resolveBackwardMaxText(path);
    }

    private resolveForwardMaxText(path: number): string {
        const sourceLevelEnd = Math.floor(this.sourcePath) + 1;
        const targetSegmentStart = this.targetData.pathSample.progress <= NUMBER_PATH_EPSILON && this.targetPath > 0 ? this.targetPath - 1 : Math.floor(this.targetPath);

        if (path < sourceLevelEnd - NUMBER_PATH_EPSILON) return this.sourceMaxText;
        if (path >= targetSegmentStart - NUMBER_PATH_EPSILON) return this.targetMaxText;

        return ELLIPSIS;
    }

    private resolveBackwardMaxText(path: number): string {
        const sourceLevelStart = Math.floor(this.sourcePath);
        const targetLevelEnd = Math.floor(this.targetPath) + 1;

        if (path >= sourceLevelStart + NUMBER_PATH_EPSILON) return this.sourceMaxText;
        if (path <= targetLevelEnd + NUMBER_PATH_EPSILON) return this.targetMaxText;

        return ELLIPSIS;
    }
}

export interface LevelBadgeAssets {
    background: WiredFxBitmap | null;
    darkening: WiredFxBitmap;
    frame: WiredFxBitmap;
    lighting: WiredFxBitmap;
    numbers: WiredFxBitmap;
}

export interface LevelBadgeSourceRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

interface LevelBadgeSourcePrebake {
    backgroundAndFrame: WiredFxBitmap;
    darkening: WiredFxBitmap;
    frame: WiredFxBitmap;
    lighting: WiredFxBitmap;
}

export interface LevelBadgeRender {
    backgroundAndFrame: WiredFxBitmap;
    sourcePrebake: LevelBadgeSourcePrebake;
}

const MAX_SHARED_BADGE_PREBAKE_DIGITS = 5;
const BADGE_DIGIT_WIDTH = 8;
const BADGE_NUMBER_Y = 5;
const SINGLE_DIGIT_NUMBER_X = 7;
const MULTI_DIGIT_NUMBER_X = 6;
const SINGLE_DIGIT_FRAME_WIDTH = 21;
const MULTI_DIGIT_RIGHT_PADDING = 5;
const BADGE_SLICE_WIDTH = 10;

/** The level badge: a three-slice frame that grows with the digit count, tinted with the level colour. */
export class LevelBadgePainter {
    private readonly prebakes = new Map<number, LevelBadgeSourcePrebake>();
    private readonly layers: { background: WiredFxBitmap | null; darkening: WiredFxBitmap; frame: WiredFxBitmap; lighting: WiredFxBitmap };
    private readonly numbers: WiredFxBitmap;

    constructor(assets: LevelBadgeAssets, sourceRect: LevelBadgeSourceRect) {
        this.numbers = assets.numbers;
        this.layers = {
            background: assets.background ? this.createNormalizedLayer(assets.background, sourceRect) : null,
            darkening: this.createNormalizedLayer(assets.darkening, sourceRect),
            frame: this.createNormalizedLayer(assets.frame, sourceRect),
            lighting: this.createNormalizedLayer(assets.lighting, sourceRect)
        };
    }

    resolveFrameWidth(digitCount: number): number {
        const digits = Math.max(1, digitCount);

        return digits === 1 ? SINGLE_DIGIT_FRAME_WIDTH : MULTI_DIGIT_NUMBER_X + digits * BADGE_DIGIT_WIDTH + MULTI_DIGIT_RIGHT_PADDING;
    }

    createBadgeRender(digitCount: number, argb: number): LevelBadgeRender {
        const sourcePrebake = this.getSourcePrebake(digitCount);
        const backgroundAndFrame = createWiredFxBitmap(sourcePrebake.backgroundAndFrame.width, sourcePrebake.backgroundAndFrame.height);
        const composer = new WiredFxComposer(backgroundAndFrame);

        composer.clear(0);
        composer.drawLayer(sourcePrebake.backgroundAndFrame, 0, 0, 'normal', 255);
        composer.drawTintedLayer(sourcePrebake.frame, 0, 0, argb, 'normal', 255);

        return { backgroundAndFrame, sourcePrebake };
    }

    drawBadge(composer: WiredFxComposer, render: LevelBadgeRender, levelText: string, x: number, y: number): void {
        composer.drawLayer(render.backgroundAndFrame, x, y, 'normal', 255);
        this.drawDigits(composer, levelText, x, y);
        composer.drawLayer(render.sourcePrebake.darkening, x, y, 'multiply', 255);
        composer.drawLayer(render.sourcePrebake.lighting, x, y, 'add', 255);
    }

    private getSourcePrebake(digitCount: number): LevelBadgeSourcePrebake {
        const digits = Math.max(1, digitCount);

        if (digits > MAX_SHARED_BADGE_PREBAKE_DIGITS) return this.createSourcePrebake(digits);

        let prebake = this.prebakes.get(digits);

        if (!prebake) {
            prebake = this.createSourcePrebake(digits);
            this.prebakes.set(digits, prebake);
        }

        return prebake;
    }

    private createSourcePrebake(digitCount: number): LevelBadgeSourcePrebake {
        const width = this.resolveFrameWidth(digitCount);
        const height = this.layers.frame.height;
        const backgroundAndFrame = createWiredFxBitmap(width, height);
        const frame = createWiredFxBitmap(width, height);
        const darkening = createWiredFxBitmap(width, height);
        const lighting = createWiredFxBitmap(width, height);
        const backgroundComposer = new WiredFxComposer(backgroundAndFrame);

        backgroundComposer.clear(0);

        if (this.layers.background) backgroundComposer.drawThreeSlice(this.layers.background, BADGE_SLICE_WIDTH, BADGE_SLICE_WIDTH, width, 0, 0, 'normal', 255);

        backgroundComposer.drawThreeSlice(this.layers.frame, BADGE_SLICE_WIDTH, BADGE_SLICE_WIDTH, width, 0, 0, 'normal', 255);
        this.drawSlicedLayer(frame, this.layers.frame);
        this.drawSlicedLayer(darkening, this.layers.darkening);
        this.drawSlicedLayer(lighting, this.layers.lighting);

        return { backgroundAndFrame, darkening, frame, lighting };
    }

    private drawSlicedLayer(target: WiredFxBitmap, layer: WiredFxBitmap): void {
        const composer = new WiredFxComposer(target);

        composer.clear(0);
        composer.drawThreeSlice(layer, BADGE_SLICE_WIDTH, BADGE_SLICE_WIDTH, target.width, 0, 0, 'normal', 255);
    }

    private drawDigits(composer: WiredFxComposer, text: string, originX: number, originY: number): void {
        const numberX = text.length === 1 ? SINGLE_DIGIT_NUMBER_X : MULTI_DIGIT_NUMBER_X;
        const y = originY + BADGE_NUMBER_Y;

        for (let index = 0; index < text.length; index++) {
            const digit = asInt(text.charAt(index));
            const x = originX + numberX + index * BADGE_DIGIT_WIDTH;

            composer.drawLayer(this.numbers, x - digit * BADGE_DIGIT_WIDTH, y, 'normal', 255, wiredFxClipRect(x, y, BADGE_DIGIT_WIDTH, this.numbers.height));
        }
    }

    private createNormalizedLayer(layer: WiredFxBitmap, sourceRect: LevelBadgeSourceRect): WiredFxBitmap {
        const bitmap = createWiredFxBitmap(sourceRect.width, sourceRect.height);
        const composer = new WiredFxComposer(bitmap);

        composer.clear(0);
        composer.drawLayer(layer, -asInt(sourceRect.x), -asInt(sourceRect.y), 'normal', 255);

        return bitmap;
    }
}

interface Glyph {
    sourceX: number;
    width: number;
}

interface NumberPart {
    text: string;
    width: number;
}

export interface LevelNumberRenderPlan {
    key: string;
    parts: NumberPart[];
    width: number;
}

const GLYPH_HEIGHT = 9;
const GLYPH_SPACING_X = -1;

const GLYPHS: Record<string, Glyph> = {
    '0': { sourceX: 0, width: 7 },
    '1': { sourceX: 8, width: 4 },
    '2': { sourceX: 13, width: 7 },
    '3': { sourceX: 21, width: 7 },
    '4': { sourceX: 29, width: 7 },
    '5': { sourceX: 37, width: 7 },
    '6': { sourceX: 45, width: 7 },
    '7': { sourceX: 53, width: 7 },
    '8': { sourceX: 61, width: 7 },
    '9': { sourceX: 69, width: 7 },
    '/': { sourceX: 77, width: 12 },
    '...': { sourceX: 90, width: 8 }
};

const resolveGlyphs = (text: string): Glyph[] => {
    const glyphs: Glyph[] = [];
    let index = 0;

    while (index < text.length) {
        if (text.slice(index, index + 3) === ELLIPSIS) {
            glyphs.push(GLYPHS[ELLIPSIS]);
            index += 3;
        } else {
            const glyph = GLYPHS[text.charAt(index)];

            if (glyph) glyphs.push(glyph);

            index++;
        }
    }

    return glyphs;
};

const measureText = (text: string): number => {
    const glyphs = resolveGlyphs(text);

    if (glyphs.length === 0) return 0;

    return glyphs.reduce((width, glyph) => width + glyph.width, 0) + GLYPH_SPACING_X * (glyphs.length - 1);
};

const measureParts = (parts: NumberPart[]): number => (parts.length === 0 ? 0 : parts.reduce((width, part) => width + part.width, 0) + GLYPH_SPACING_X * (parts.length - 1));

const createPlan = (key: string, texts: string[]): LevelNumberRenderPlan => {
    const parts = texts.filter((text) => text.length > 0).map((text) => ({ text, width: measureText(text) }));

    return { key, parts, width: measureParts(parts) };
};

/** The small "value/max" numbers; drops the max, then digits, when they do not fit. */
export class LevelDetailsNumberPainter {
    private readonly textBitmaps = new Map<string, WiredFxBitmap>();

    constructor(private readonly numbers: WiredFxBitmap) {}

    createRenderPlan(currentText: string, maxText: string, maxWidth: number): LevelNumberRenderPlan {
        const available = Math.max(0, maxWidth);
        const full = createPlan(`full:${currentText}/${maxText}`, [currentText, '/', maxText]);

        if (full.width <= available) return full;

        const current = createPlan(`current:${currentText}`, [currentText]);

        if (current.width <= available) return current;

        return this.createTruncatedCurrentPlan(currentText, available);
    }

    draw(composer: WiredFxComposer, plan: LevelNumberRenderPlan, x: number, y: number): void {
        let partX = x;

        for (const part of plan.parts) {
            composer.drawLayer(this.getTextBitmap(part.text), partX, y, 'normal', 255);
            partX += part.width + GLYPH_SPACING_X;
        }
    }

    private createTruncatedCurrentPlan(currentText: string, available: number): LevelNumberRenderPlan {
        for (let length = currentText.length; length > 0; length--) {
            const prefix = currentText.slice(0, length);
            const plan = createPlan(`truncated:${prefix}...`, [prefix, ELLIPSIS]);

            if (plan.width <= available) return plan;
        }

        const ellipsis = createPlan('truncated:...', [ELLIPSIS]);

        return ellipsis.width <= available ? ellipsis : { key: 'empty', parts: [], width: 0 };
    }

    private getTextBitmap(text: string): WiredFxBitmap {
        const cached = this.textBitmaps.get(text);

        if (cached) return cached;

        const bitmap = createWiredFxBitmap(Math.max(1, measureText(text)), GLYPH_HEIGHT);
        const composer = new WiredFxComposer(bitmap);
        let x = 0;

        composer.clear(0);

        for (const glyph of resolveGlyphs(text)) {
            composer.drawLayer(this.numbers, x - glyph.sourceX, 0, 'normal', 255, wiredFxClipRect(x, 0, glyph.width, GLYPH_HEIGHT));
            x += glyph.width + GLYPH_SPACING_X;
        }

        this.textBitmaps.set(text, bitmap);

        return bitmap;
    }
}
