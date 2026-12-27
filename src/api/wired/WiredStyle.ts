import { WIRED_PALETTES, WiredPalette, WiredPaletteName } from './WiredPalettes';

/** Default is stored as an empty preference. */
export const WIRED_STYLE_DEFAULT = '';
export const WIRED_STYLE_OPTIONS = [
    WIRED_STYLE_DEFAULT,
    'illumina',
    'dark illumina',
    'midnight illumina',
    'twilight illumina',
    'forest illumina',
    'rose illumina',
    'frost illumina',
    'crimson illumina'
] as const;

export type WiredStyleName = (typeof WIRED_STYLE_OPTIONS)[number];
export type WiredShellStyle = 'volter' | 'volter_blue' | 'volter_green' | 'volter_yellow' | 'illumina' | 'ubuntu';
export type WiredVolterStyle = Extract<WiredShellStyle, `volter${string}`>;

export interface WiredTheme {
    palette: WiredPalette;
    /** Midnight with the animated holiday header. */
    isHoliday: boolean;
}

export const normalizeWiredStyle = (value: unknown): WiredStyleName =>
    typeof value === 'string' && (WIRED_STYLE_OPTIONS as readonly string[]).includes(value) ? (value as WiredStyleName) : WIRED_STYLE_DEFAULT;

/** From 1 December to 6 January in UTC the default theme has the holiday header. */
export const isWiredHolidaySeason = (date: Date = new Date()): boolean => date.getUTCMonth() === 11 || (date.getUTCMonth() === 0 && date.getUTCDate() <= 6);

/** The theme of a stored style; null is the light look. */
export const resolveWiredTheme = (value: unknown, date: Date = new Date()): WiredTheme | null => {
    const style = normalizeWiredStyle(value);

    if (style === WIRED_STYLE_DEFAULT) return { palette: WIRED_PALETTES.midnight, isHoliday: isWiredHolidaySeason(date) };
    if (style === 'illumina') return null;

    return { palette: WIRED_PALETTES[style.replace(' illumina', '') as WiredPaletteName], isHoliday: false };
};

/** v75 bRe selects prototype factories before the active ordinary factory. */
export const resolveWiredStyle = (activeStyle: WiredShellStyle, furniClassName: string = ''): WiredShellStyle => {
    switch (furniClassName) {
        case 'wf_ltdproto_act_toggle_state':
            return 'volter_yellow';
        case 'wf_proto_trg_at_given_time':
            return 'volter_blue';
        case 'wf_proto_cnd_trggrer_on_frn':
            return 'volter_green';
        default:
            return activeStyle;
    }
};

export const wiredStyleClassName = (value: WiredShellStyle): string => `volt-wired--style-${value}`;

export const isWiredVolterStyle = (value: WiredShellStyle): value is WiredVolterStyle => value.startsWith('volter');

export const wiredStyleWidth = (style: WiredShellStyle): number =>
    style === 'volter_blue' || style === 'volter_green' || style === 'volter_yellow' ? 256 : 240;

/** Native subtype codes passed by WiredBaseView; legacy layout enums are a different namespace. */
export const wiredWidthMultiplier = (wiredType: string, code: number): number => {
    if (wiredType === 'action') {
        if (code === 64) return 1.4; // SendLinkDataframe widthModifier (WIN63-202610131318)
        if (code === 1) return 1.06; // fke:417428
        if (code === 55) return 1.2; // ake:416900
        if (code === 80) return 1.5; // CinematicSpeech widthModifier
    }
    if (wiredType === 'extra') {
        if (code === 1005) return 1.35; // VariableLeaderboardAddon widthModifier (WIN63-202610131318)
        if (code === 2002) return 1.4; // VariablesWebApiAddon widthModifier L150 (WIN63-202610131318)
        if (code === 21) return 1.3; // aAe:412944
        if (code === 20) return 1.2; // hAe:414180
        if (code >= 1200 && code <= 1205) return 1.45; // Cb:414466
        if (code === 2004) return 1.2; // ContextMenuItem widthModifier
    }
    if (wiredType === 'condition' && code === 43) return 1.4; // VariableAge widthModifier (WIN63-202610131318)
    if (wiredType === 'trigger') {
        if (code === 28) return 1.5; // RoomInitialized widthModifier (WIN63-202610131318)
        if (code === 30) return 1.4; // ReceiveLinkDataframe widthModifier (WIN63-202610131318)
    }
    return 1;
};

/** The key and the English text of a style in the picker. */
export const wiredStyleLabel = (style: WiredStyleName): { key: string; fallback: string } => {
    const name = style === WIRED_STYLE_DEFAULT ? 'default' : style === 'illumina' ? 'light' : style.replace(' illumina', '');

    return {
        key: `wiredmenu.settings.preferences.wired_style.${name}`,
        fallback: name === 'default' ? 'Default (%name%)' : name.charAt(0).toUpperCase() + name.slice(1)
    };
};

/** The key and the English text of the theme that Default uses now. */
export const wiredDefaultStyleLabel = (date: Date = new Date()): { key: string; fallback: string } =>
    isWiredHolidaySeason(date) ? { key: 'wiredmenu.settings.preferences.wired_style.holidays', fallback: 'Holidays' } : wiredStyleLabel('midnight illumina');
