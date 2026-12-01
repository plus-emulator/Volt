import { WIRED_FX_COLOR_DYNAMIC_LEVELLING, WIRED_FX_COLOR_DYNAMIC_RED_TO_GREEN, WIRED_FX_COLOR_DYNAMIC_TEAM, WIRED_FX_PALETTE } from '../../../../api';

/** Port of AIR VariableFxColorType: colour type names, their RGB and the dynamic colour rules. */
export type WiredFxExtra = Record<string, string> | null | undefined;

export interface WiredFxPaintColor {
    typeName: string;
    rgb: number;
    isMetallic: boolean;
    dynamicBandIndex?: number;
    snapTransition?: boolean;
}

const COLORS: Record<string, [number, boolean]> = {
    GREEN: [0x36b24a, false],
    LIME_GREEN: [0x8ddc35, false],
    YELLOW: [0xffd83d, false],
    ORANGE: [0xff9f24, false],
    RED: [0xdf291e, false],
    CYAN: [0x42d4e8, false],
    BLUE: [0x3b7de3, false],
    PURPLE: [0x8751d1, false],
    PINK: [0xff6fb3, false],
    BROWN: [0x8a533a, false],
    BEIGE: [0xd6c28c, false],
    TEAL: [0x2fb7a8, false],
    INDIGO: [0x4d5bd7, false],
    MAGENTA: [0xd64bc1, false],
    LIGHT_BLUE: [0x82cfff, false],
    FIRE_ORANGE: [0xff5a1f, false],
    DARK_GREEN: [0x1f6f3a, false],
    DARK_BLUE: [0x1f3d8f, false],
    WHITE: [0xd8d8d8, false],
    BRONZE: [0xcd7f32, true],
    SILVER: [0xc0c0c0, true],
    GOLD: [0xffc83d, true],
    DIAMOND: [0x8eeaff, true],
    EMERALD: [0x27c46b, true],
    DYNAMIC_RED_TO_GREEN: [0xdf291e, false],
    DYNAMIC_LEVELLING: [0x2dcc1e, false],
    DYNAMIC_TEAM_COLOR: [0xd8d8d8, false],
    DYNAMIC_DELEGATED: [0xffffff, false]
};

const RED_TO_GREEN_BANDS = [0xef2318, 0xfc9910, 0x0dcd1e];

/** The colour type name AIR uses for one of the server's colour ids. */
export const wiredFxColorTypeName = (colorId: number): string => {
    switch (colorId) {
        case WIRED_FX_COLOR_DYNAMIC_RED_TO_GREEN:
            return 'DYNAMIC_RED_TO_GREEN';
        case WIRED_FX_COLOR_DYNAMIC_LEVELLING:
            return 'DYNAMIC_LEVELLING';
        case WIRED_FX_COLOR_DYNAMIC_TEAM:
            return 'DYNAMIC_TEAM_COLOR';
    }

    const palette = WIRED_FX_PALETTE.find((entry) => entry.id === colorId);

    return palette ? palette.name.toUpperCase() : 'NOT_APPLICABLE';
};

export const readWiredFxExtra = (extra: WiredFxExtra, key: string): string | null => {
    const value = extra?.[key];

    return value === undefined || value === null ? null : String(value).trim();
};

export const parseWiredFxRgb = (value: string | null): number | null => {
    if (value === null) return null;

    const hex = value.trim().replace(/^#/, '').replace(/^0x/i, '');

    return /^[0-9a-f]{6}$/i.test(hex) ? parseInt(hex, 16) & 0xffffff : null;
};

export const resolveWiredFxColor = (typeName: string): WiredFxPaintColor => {
    const entry = COLORS[typeName];

    return entry ? { typeName, rgb: entry[0], isMetallic: entry[1] } : { typeName: 'NOT_APPLICABLE', rgb: 0xffffff, isMetallic: false };
};

const parseWiredFxBoolean = (value: string | null): boolean | null => {
    const text = (value ?? '').toLowerCase();

    return text === 'true' ? true : text === 'false' ? false : null;
};

/** The "color" and "metallic" extras override the colour type. */
export const resolveWiredFxPaintColor = (typeName: string, extra?: WiredFxExtra): WiredFxPaintColor => {
    const color = resolveWiredFxColor(typeName);
    const override = parseWiredFxRgb(readWiredFxExtra(extra, 'color'));

    return { typeName: color.typeName, rgb: override ?? color.rgb, isMetallic: parseWiredFxBoolean(readWiredFxExtra(extra, 'metallic')) ?? color.isMetallic };
};

const rgbFromHsv = (hue: number, saturation: number, value: number): number => {
    const h = ((hue % 360) + 360) % 360;
    const chroma = value * saturation;
    const section = h / 60;
    const x = chroma * (1 - Math.abs((section % 2) - 1));
    const m = value - chroma;
    const [r, g, b] =
        section < 1 ? [chroma, x, 0] : section < 2 ? [x, chroma, 0] : section < 3 ? [0, chroma, x] : section < 4 ? [0, x, chroma] : section < 5 ? [x, 0, chroma] : [chroma, 0, x];

    return ((Math.floor((r + m) * 255) << 16) | (Math.floor((g + m) * 255) << 8) | Math.floor((b + m) * 255)) >>> 0;
};

const levellingRgb = (statusExtra: WiredFxExtra): number => {
    const maxLevel = Math.trunc(Number(readWiredFxExtra(statusExtra, 'max_level'))) || 0;
    const maxed = (readWiredFxExtra(statusExtra, 'is_maxed') ?? '').toLowerCase() === 'true';

    if (maxLevel <= 1) return maxed ? rgbFromHsv(360, 0.85, 0.8) : rgbFromHsv(115, 0.85, 0.8);

    const level = Math.trunc(Number(readWiredFxExtra(statusExtra, 'current_level'))) || 0;
    const ratio = Math.max(0, Math.min(1, (level - 1) / (maxLevel - 1)));

    return rgbFromHsv(115 + 245 * ratio, 0.85, 0.8);
};

export const resolveWiredFxTargetPaintColor = (typeName: string, extra?: WiredFxExtra, progress = 0, statusExtra?: WiredFxExtra): WiredFxPaintColor => {
    const color = resolveWiredFxColor(typeName);

    switch (color.typeName) {
        case 'DYNAMIC_RED_TO_GREEN': {
            const clamped = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
            const index = clamped < 1 / 3 ? 0 : clamped < 2 / 3 ? 1 : 2;

            return { typeName: color.typeName, rgb: RED_TO_GREEN_BANDS[index], isMetallic: false, dynamicBandIndex: index };
        }
        case 'DYNAMIC_LEVELLING':
            return { typeName: color.typeName, rgb: levellingRgb(statusExtra), isMetallic: false, snapTransition: true };
        case 'DYNAMIC_DELEGATED':
        case 'DYNAMIC_TEAM_COLOR':
            return { typeName: color.typeName, rgb: parseWiredFxRgb(readWiredFxExtra(statusExtra, 'delegated_color')) ?? color.rgb, isMetallic: false, snapTransition: true };
        default:
            return resolveWiredFxPaintColor(typeName, extra);
    }
};

export const resolveWiredFxDynamicBandRgb = (typeName: string, band: number): number | null =>
    resolveWiredFxColor(typeName).typeName === 'DYNAMIC_RED_TO_GREEN' ? RED_TO_GREEN_BANDS[Math.max(0, Math.min(2, band))] : null;

export const isWiredFxDynamicPaintColor = (typeName: string): boolean => resolveWiredFxColor(typeName).typeName.startsWith('DYNAMIC_');

/** The width name AIR uses for one of the server's width ids. */
export const wiredFxWidthName = (widthId: number): string =>
    ({ [-1]: 'not_applicable', 0: 'extra_small', 1: 'small', 2: 'medium', 3: 'large', 4: 'extra_large', 100: 'big_mahoosive_chonky' })[widthId] ?? 'medium';
