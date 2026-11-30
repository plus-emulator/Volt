import { createWiredFxBitmap, WiredFxBitmap } from './WiredFxAssets';
import { readWiredFxExtra, resolveWiredFxColor, parseWiredFxRgb, resolveWiredFxPaintColor, resolveWiredFxTargetPaintColor } from './WiredFxColor';
import { WiredFxComposer, wiredFxColorTransform } from './WiredFxComposer';
import { resolveWiredFxConfiguredIcon, resolveWiredFxIconAlignment, resolveWiredFxIconLayout, WiredFxConfiguredIcon, WiredFxIconLayout } from './WiredFxIcon';
import { getOrCreateWiredFxPrebake, WiredFxFrame, WiredFxRenderer, WiredFxRendererContext } from './WiredFxRenderer';

/** Ports of AIR NumberDisplayRendererBase, RecolorableNumberDisplayRenderer and BakedColorNumberDisplayRenderer. */
interface Digit {
    value: string;
    sourceX: number;
    width: number;
}

interface NumberDesign {
    design: string;
    digitHeight: number;
    digitSpacing: number;
    iconContentYOffsetPx: number;
    iconOverlapPx: number;
    digits: Digit[];
    layers?: { numbers: string; numberLines?: string; darkening?: string; lighting?: string };
    colorRows?: Record<string, number>;
}

const digits = (spec: [string, number, number][]): Digit[] => spec.map(([value, sourceX, width]) => ({ value, sourceX, width }));

const RECOLORABLE: Record<string, NumberDesign> = {
    blocky: {
        design: 'blocky',
        digitHeight: 22,
        digitSpacing: 3,
        iconContentYOffsetPx: 0,
        iconOverlapPx: -6,
        digits: digits([['0', 0, 13], ['1', 14, 9], ['2', 24, 13], ['3', 38, 13], ['4', 52, 13], ['5', 66, 13], ['6', 80, 13], ['7', 94, 13], ['8', 108, 13], ['9', 122, 13], ['-', 136, 13]]),
        layers: { numbers: 'variablefx_number_blocky_numbers', darkening: 'variablefx_number_blocky_darkening', lighting: 'variablefx_number_blocky_lighting' }
    },
    shalimar: {
        design: 'shalimar',
        digitHeight: 23,
        digitSpacing: 3,
        iconContentYOffsetPx: 0,
        iconOverlapPx: -6,
        digits: digits([['0', 0, 17], ['1', 18, 17], ['2', 36, 17], ['3', 54, 17], ['4', 72, 17], ['5', 90, 17], ['6', 108, 17], ['7', 126, 17], ['8', 144, 17], ['9', 162, 17], ['-', 180, 17]]),
        layers: {
            numbers: 'variablefx_number_shalimar_numbers',
            numberLines: 'variablefx_number_shalimar_number_lines',
            darkening: 'variablefx_number_shalimar_darkening',
            lighting: 'variablefx_number_shalimar_lighting'
        }
    }
};

const BAKED: Record<string, NumberDesign> = {
    freeze_style: {
        design: 'freeze_style',
        digitHeight: 21,
        digitSpacing: -4,
        iconContentYOffsetPx: 0,
        iconOverlapPx: -1,
        digits: digits([['0', 0, 16], ['1', 17, 13], ['2', 31, 16], ['3', 48, 16], ['4', 65, 16], ['5', 82, 16], ['6', 99, 16], ['7', 116, 16], ['8', 133, 16], ['9', 150, 16], ['-', 167, 16]]),
        colorRows: { RED: 0, GREEN: 22, BLUE: 44, YELLOW: 66, WHITE: 88 }
    }
};

const displayValue = (value: number) => (Number.isFinite(value) ? String(Math.trunc(value)) : '0');

const requireLayer = (context: WiredFxRendererContext, name: string): WiredFxBitmap => {
    const bitmap = context.assetProvider.getBitmapData(name);

    if (!bitmap) throw new Error(`Missing Variable FX number display layer '${name}'.`);

    return bitmap;
};

abstract class WiredFxNumberDisplayBase implements WiredFxRenderer {
    readonly frame = new WiredFxFrame();
    private readonly digitsByValue = new Map<string, Digit>();
    private readonly icon: WiredFxConfiguredIcon | null;
    private readonly alignment: string;
    private value: string;
    private lastRenderedValue = '';

    protected constructor(context: WiredFxRendererContext, protected readonly design: NumberDesign) {
        this.value = displayValue(context.status.value);
        this.icon = resolveWiredFxConfiguredIcon(context);
        this.alignment = resolveWiredFxIconAlignment(context);

        for (const digit of design.digits) this.digitsByValue.set(digit.value, digit);
    }

    updateData(context: WiredFxRendererContext, now: number): void {
        this.value = displayValue(context.status.value);
        this.updateRendererData(context, now);
    }

    needsUpdate(): boolean {
        return this.frame.bitmapData === null || this.value !== this.lastRenderedValue || this.needsRendererUpdate();
    }

    update(now: number): boolean {
        if (!this.needsUpdate()) return false;

        const layout = this.layout();

        if (!this.frame.bitmapData || this.frame.width !== layout.frameWidth || this.frame.height !== layout.frameHeight) {
            this.frame.bitmapData = createWiredFxBitmap(layout.frameWidth, layout.frameHeight);
            this.frame.width = layout.frameWidth;
            this.frame.height = layout.frameHeight;
        }

        const composer = new WiredFxComposer(this.frame.bitmapData);
        let x = layout.contentX;

        composer.clear(0);

        for (const digit of this.displayDigits()) {
            this.drawDigit(composer, digit, x, layout.contentY);
            x += digit.width + this.design.digitSpacing;
        }

        if (this.icon) for (const placement of layout.placements) composer.drawLayer(this.icon.bitmapData, placement.x, placement.y, 'normal', 255);

        this.lastRenderedValue = this.value;
        this.didRenderFrame(now);
        this.frame.updateId++;

        return true;
    }

    protected abstract drawDigit(composer: WiredFxComposer, digit: Digit, x: number, y: number): void;
    protected updateRendererData(_context: WiredFxRendererContext, _now: number): void {}
    protected needsRendererUpdate(): boolean {
        return false;
    }
    protected didRenderFrame(_now: number): void {}

    private displayDigits(): Digit[] {
        return [...this.value].map((character) => {
            const digit = this.digitsByValue.get(character);

            if (!digit) throw new Error(`Missing Variable FX number display digit '${character}'.`);

            return digit;
        });
    }

    private layout(): WiredFxIconLayout {
        const digits = this.displayDigits();
        const contentWidth = Math.max(0, digits.reduce((width, digit, index) => width + digit.width + (index > 0 ? this.design.digitSpacing : 0), 0));

        return resolveWiredFxIconLayout({
            alignment: this.alignment,
            contentWidth,
            contentHeight: this.design.digitHeight,
            contentYOffsetPx: this.design.iconContentYOffsetPx,
            iconWidth: this.icon?.bitmapData.width ?? 0,
            iconHeight: this.icon?.bitmapData.height ?? 0,
            overlapPx: this.design.iconOverlapPx
        });
    }
}

/** RecolorableNumberDisplayColorPrebake: the digit strip multiplied by one colour, then its shading layers. */
class RecolorablePrebake {
    private readonly byColor = new Map<number, WiredFxBitmap>();

    constructor(private readonly layers: { numbers: WiredFxBitmap; numberLines: WiredFxBitmap | null; darkening: WiredFxBitmap | null; lighting: WiredFxBitmap | null }) {}

    numbersFor(rgb: number): WiredFxBitmap {
        const color = rgb & 0xffffff;
        const cached = this.byColor.get(color);

        if (cached) return cached;

        const { numbers, numberLines, darkening, lighting } = this.layers;
        const bitmap = createWiredFxBitmap(numbers.width, numbers.height);
        const composer = new WiredFxComposer(bitmap);

        composer.drawSourceRegion(numbers, 0, 0, numbers.width, numbers.height, 0, 0, 'normal', 255, null, wiredFxColorTransform(((color >>> 16) & 0xff) / 255, ((color >>> 8) & 0xff) / 255, (color & 0xff) / 255, 1));

        if (numberLines) composer.drawLayer(numberLines, 0, 0, 'normal', 255);
        if (darkening) composer.drawLayer(darkening, 0, 0, 'multiply', 255);
        if (lighting) composer.drawLayer(lighting, 0, 0, 'add', 255);

        this.byColor.set(color, bitmap);

        return bitmap;
    }
}

const paintRgb = (context: WiredFxRendererContext) =>
    resolveWiredFxColor(context.config.color).typeName === 'DYNAMIC_TEAM_COLOR'
        ? resolveWiredFxTargetPaintColor(context.config.color, context.config.extra, 0, context.status.extra).rgb
        : resolveWiredFxPaintColor(context.config.color, context.config.extra).rgb;

export class WiredFxRecolorableNumberDisplay extends WiredFxNumberDisplayBase {
    private readonly prebake: RecolorablePrebake;
    private rgb: number;
    private renderedRgb: number | null = null;

    constructor(context: WiredFxRendererContext) {
        const design = RECOLORABLE[readWiredFxExtra(context.config.extra, 'design') ?? ''];

        if (!design) throw new Error(`Unknown recolorable Variable FX number display design '${readWiredFxExtra(context.config.extra, 'design') ?? ''}'.`);

        super(context, design);

        const layer = (name?: string) => (name ? requireLayer(context, name) : null);

        this.prebake = getOrCreateWiredFxPrebake(
            context.config,
            () => new RecolorablePrebake({ numbers: requireLayer(context, design.layers.numbers), numberLines: layer(design.layers.numberLines), darkening: layer(design.layers.darkening), lighting: layer(design.layers.lighting) }),
            'number_recolorable'
        );
        this.rgb = paintRgb(context);
    }

    protected drawDigit(composer: WiredFxComposer, digit: Digit, x: number, y: number): void {
        composer.drawSourceRegion(this.prebake.numbersFor(this.rgb), digit.sourceX, 0, digit.width, this.design.digitHeight, x, y, 'normal', 255);
    }

    protected updateRendererData(context: WiredFxRendererContext): void {
        this.rgb = paintRgb(context);
    }

    protected needsRendererUpdate(): boolean {
        return this.renderedRgb !== this.rgb;
    }

    protected didRenderFrame(): void {
        this.renderedRgb = this.rgb;
    }
}

export class WiredFxBakedColorNumberDisplay extends WiredFxNumberDisplayBase {
    private readonly numbers: WiredFxBitmap;
    private readonly dynamicTeamColor: boolean;
    private sourceY: number;
    private renderedSourceY: number | null = null;

    constructor(context: WiredFxRendererContext) {
        const design = BAKED[readWiredFxExtra(context.config.extra, 'design') ?? ''];

        if (!design) throw new Error(`Unknown baked-color Variable FX number display design '${readWiredFxExtra(context.config.extra, 'design') ?? ''}'.`);

        super(context, design);
        this.numbers = requireLayer(context, `variablefx_number_${design.design}_numbers`);
        this.dynamicTeamColor = resolveWiredFxColor(context.config.color).typeName === 'DYNAMIC_TEAM_COLOR';
        this.sourceY = this.resolveSourceY(context);
    }

    protected drawDigit(composer: WiredFxComposer, digit: Digit, x: number, y: number): void {
        composer.drawSourceRegion(this.numbers, digit.sourceX, this.sourceY, digit.width, this.design.digitHeight, x, y, 'normal', 255);
    }

    protected updateRendererData(context: WiredFxRendererContext): void {
        if (this.dynamicTeamColor) this.sourceY = this.resolveSourceY(context);
    }

    protected needsRendererUpdate(): boolean {
        return this.renderedSourceY !== this.sourceY;
    }

    protected didRenderFrame(): void {
        this.renderedSourceY = this.sourceY;
    }

    private resolveSourceY(context: WiredFxRendererContext): number {
        const rows = this.design.colorRows;
        const typeName = resolveWiredFxColor(context.config.color).typeName;
        const rowName = typeName === 'DYNAMIC_TEAM_COLOR' ? this.delegatedRow(context) : typeName;

        return rows[rowName] ?? rows.GREEN ?? 0;
    }

    private delegatedRow(context: WiredFxRendererContext): string {
        const rows = this.design.colorRows;
        const delegated = parseWiredFxRgb(readWiredFxExtra(context.status.extra, 'delegated_color'));

        if (delegated !== null) {
            for (const name of Object.keys(rows)) if (resolveWiredFxColor(name).rgb === delegated) return name;
        }

        return rows.WHITE !== undefined ? 'WHITE' : 'GREEN';
    }
}
