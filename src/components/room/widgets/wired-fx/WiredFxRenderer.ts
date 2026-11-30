import { WiredFxAssetProvider, WiredFxBitmap } from './WiredFxAssets';
import { resolveWiredFxDynamicBandRgb, resolveWiredFxTargetPaintColor, WiredFxExtra, WiredFxPaintColor } from './WiredFxColor';

/** Ports of the AIR Variable FX renderer contract (VariableFxRenderer, VariableFxRendererContext, VariableFxFrame). */
export interface WiredFxConfigData {
    rendererId: number;
    /** The AIR colour type name, such as "INDIGO" or "DYNAMIC_TEAM_COLOR". */
    color: string;
    /** The AIR width name, such as "medium". */
    width: string;
    extra: Record<string, string>;
}

export interface WiredFxStatusData {
    value: number;
    extra: Record<string, string>;
    isInitialize: boolean;
}

export interface WiredFxRendererContext {
    assetProvider: WiredFxAssetProvider;
    config: WiredFxConfigData;
    status: WiredFxStatusData;
    effectiveMinValue: number;
    effectiveMaxValue: number;
    progress: number;
}

export class WiredFxFrame {
    bitmapData: WiredFxBitmap | null = null;
    updateId = 0;
    width = 0;
    height = 0;

    disposeBitmap(): void {
        this.bitmapData = null;
        this.width = 0;
        this.height = 0;
    }
}

export interface WiredFxRenderer {
    readonly frame: WiredFxFrame;
    /** True while the renderer animates on its own, such as moving stripes. */
    readonly isContinuous?: boolean;
    updateData(context: WiredFxRendererContext, now: number): void;
    needsUpdate(now: number): boolean;
    update(now: number): boolean;
}

const prebakes = new Map<string, unknown>();

const prebakeKey = (config: WiredFxConfigData) =>
    JSON.stringify([config.rendererId, config.color, config.width, Object.entries(config.extra ?? {}).sort(([left], [right]) => left.localeCompare(right))]);

/** AIR VariableFxConfigRendererPrebake: work shared by every value drawn with the same config. */
export const getOrCreateWiredFxPrebake = <T>(config: WiredFxConfigData, create: () => T, scope = ''): T => {
    const key = `${scope}|${prebakeKey(config)}`;

    if (prebakes.has(key)) return prebakes.get(key) as T;

    if (prebakes.size >= 256) prebakes.clear();

    const prebake = create();

    prebakes.set(key, prebake);

    return prebake;
};

/** AIR AnimatedColor: a linear RGB fade. */
export class WiredFxAnimatedColor {
    private from = 0;
    private startedAt = 0;
    private target = 0;
    value = 0;

    constructor(private readonly durationMs: number) {
        this.durationMs = Math.max(0, durationMs);
    }

    snapTo(rgb: number, now: number): void {
        const color = rgb & 0xffffff;

        this.from = this.target = this.value = color;
        this.startedAt = now;
    }

    setTarget(rgb: number, now: number): void {
        this.update(now);
        this.from = this.value;
        this.startedAt = now;
        this.target = rgb & 0xffffff;
    }

    needsUpdate(): boolean {
        return this.value !== this.target;
    }

    update(now: number): boolean {
        const previous = this.value;

        if (this.durationMs === 0 || now >= this.startedAt + this.durationMs) {
            this.value = this.target;

            return previous !== this.value;
        }

        const ratio = Math.max(0, (now - this.startedAt) / this.durationMs);
        const channel = (shift: number) => Math.round(((this.from >> shift) & 0xff) + (((this.target >> shift) & 0xff) - ((this.from >> shift) & 0xff)) * ratio);

        this.value = (channel(16) << 16) | (channel(8) << 8) | channel(0);

        return previous !== this.value;
    }
}

export interface WiredFxPaintSource {
    color: string;
    extra: WiredFxExtra;
    progress: number;
    statusExtra: WiredFxExtra;
}

/** AIR AnimatedPaintColor: fades between colours, and walks red-to-green one band at a time. */
export class WiredFxAnimatedPaintColor {
    private readonly color: WiredFxAnimatedColor;
    private band: number | null = null;
    private targetRgb = -1;
    private direction = 0;

    constructor(durationMs: number) {
        this.color = new WiredFxAnimatedColor(durationMs);
    }

    get value(): number {
        return this.color.value;
    }

    get argb(): number {
        return (0xff000000 | this.color.value) >>> 0;
    }

    snapTo(source: WiredFxPaintSource, now: number): void {
        const paint = this.resolve(source);
        const rgb = paint.rgb & 0xffffff;

        this.color.snapTo(rgb, now);
        this.band = paint.dynamicBandIndex ?? null;
        this.targetRgb = rgb;
        this.direction = 0;
    }

    setTarget(source: WiredFxPaintSource, now: number): void {
        this.syncTarget(source, now);
    }

    needsUpdate(): boolean {
        return this.color.needsUpdate();
    }

    update(source: WiredFxPaintSource, now: number): boolean {
        const before = this.syncTarget(source, now);
        const moved = this.color.update(now);
        const after = this.syncTarget(source, now);

        return before || moved || after;
    }

    private syncTarget(source: WiredFxPaintSource, now: number): boolean {
        const paint = this.resolve(source);

        if (paint.snapTransition) return this.snapColorTarget(paint.rgb, null, now);

        if (paint.dynamicBandIndex === undefined || paint.dynamicBandIndex === null) return this.setColorTarget(paint.rgb, null, now);

        const band = this.nextBand(paint.dynamicBandIndex);
        const bandRgb = resolveWiredFxDynamicBandRgb(source.color, band);

        return this.setColorTarget(bandRgb ?? paint.rgb, band, now);
    }

    private setColorTarget(rgb: number, band: number | null, now: number): boolean {
        const color = rgb & 0xffffff;

        if (this.targetRgb === color && this.band === band) return false;

        const previousBand = this.band;

        this.color.setTarget(color, now);
        this.band = band;
        this.targetRgb = color;
        this.direction = previousBand !== null && band !== null ? Math.sign(band - previousBand) : 0;

        return true;
    }

    private snapColorTarget(rgb: number, band: number | null, now: number): boolean {
        const color = rgb & 0xffffff;

        if (this.targetRgb === color && this.band === band && this.color.value === color) return false;

        this.color.snapTo(color, now);
        this.band = band;
        this.targetRgb = color;
        this.direction = 0;

        return true;
    }

    private nextBand(band: number): number {
        if (this.band === null || band === this.band) return this.band ?? band;

        const direction = Math.sign(band - this.band);
        const atTarget = this.color.value === this.targetRgb;

        if (!atTarget && direction === this.direction) return this.band;
        if (!atTarget) return band;

        return this.band + direction;
    }

    private resolve(source: WiredFxPaintSource): WiredFxPaintColor {
        return resolveWiredFxTargetPaintColor(source.color, source.extra, source.progress, source.statusExtra);
    }
}
