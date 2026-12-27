import { createContext, CSSProperties, FC, PropsWithChildren, useContext } from 'react';
import type { WiredPalette } from '../../../api/wired/WiredPalettes';
import type { WiredTheme } from '../../../api/wired/WiredStyle';
import { IlluminaMenuLook, illuminaListSkin } from '../../../common/dropmenu/HabboDropMenuView';
import menuXml from '../../../assets/images/wired/palettes/dropmenu.xml?raw';
import { parseNativeSkin } from '../../mod-tools/native/NativeSkin';
import { WIRED_ADVANCED_SURFACE_COLOR, WIRED_SURFACE_COLOR, WiredSurfaceContext } from './WiredSurface';

const FILES = import.meta.glob('../../../assets/images/wired/palettes/*/*.png', { eager: true, import: 'default' }) as Record<string, string>;
const file = (palette: string, name: string): string | undefined => FILES[`../../../assets/images/wired/palettes/${palette}/${name}.png`];
const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

/** Null while the editor has the light look. */
const WiredPaletteContext = createContext<WiredTheme | null>(null);

export const useWiredPalette = (): WiredPalette | null => useContext(WiredPaletteContext)?.palette ?? null;
export const useWiredHolidayHeader = (): boolean => useContext(WiredPaletteContext)?.isHoliday ?? false;

/** The picture of the palette, else the one all dark palettes share, else the light one. */
export const wiredPaletteAsset = (palette: WiredPalette | null, name: string, light: string): string =>
    (palette && (file(palette.name, name) ?? (palette.dark ? file('dark', name) : undefined))) || light;

const SKIN_PARTS = [
    'frame', 'close', 'menu', 'radio', 'checkbox', 'input-left', 'input-mid', 'input-right', 'dropdown-left', 'dropdown-mid', 'dropdown-right',
    'dropdown-left-hover', 'dropdown-mid-hover', 'dropdown-right-hover', 'uparrow', 'downarrow'
];

const COLOR_VARIABLES: Partial<Record<keyof WiredPalette, string>> = {
    body: 'body', base: 'base', split: 'split', splitLight: 'split-light', soft: 'soft', title: 'title', ink: 'ink', field: 'field', arrow: 'arrow', muted: 'muted', line: 'line',
    inactive: 'inactive', selected: 'selected', rowText: 'row-text', menuEdge: 'menu-edge', menu: 'menu', menuHover: 'menu-hover', panel: 'panel', panelEdge: 'panel-edge', inset: 'inset',
    insetEdge: 'inset-edge', swatches: 'swatches', swatchesEdge: 'swatches-edge', limit: 'limit', listHover: 'list-hover', listSelected: 'list-selected', barTrack: 'bar-track',
    barEdge: 'bar-edge', barThumb: 'bar-thumb', barThumbShade: 'bar-thumb-shade', barThumbEdge: 'bar-thumb-edge'
};

export interface WiredPaletteLook {
    className: string;
    style?: CSSProperties;
}

const LIGHT_LOOK: WiredPaletteLook = { className: '' };
const looks = new Map<string, WiredPaletteLook>();

/** The class and the variables that WiredView.css reads. A portal needs them too, because it is outside the frame. */
export const wiredPaletteLook = (palette: WiredPalette | null): WiredPaletteLook => {
    if (!palette) return LIGHT_LOOK;

    let look = looks.get(palette.name);

    if (!look) {
        const style: Record<string, string> = {};

        for (const [key, variable] of Object.entries(COLOR_VARIABLES)) style[`--wired-${variable}`] = hex(palette[key as keyof WiredPalette] as number);
        for (const part of SKIN_PARTS) style[`--wired-img-${part}`] = `url("${file(palette.name, part)}")`;
        if (palette.dark) {
            style['--wired-etching'] = 'none';
            style['--wired-red'] = hex(wiredTones(palette).red);
        }

        look = { className: `volt-wired--palette volt-wired--palette-${palette.dark ? 'dark' : 'light'}`, style: style as CSSProperties };
        looks.set(palette.name, look);
    }

    return look;
};

export const useWiredPaletteLook = (): WiredPaletteLook => wiredPaletteLook(useWiredPalette());

export const WiredPaletteProvider: FC<PropsWithChildren<{ theme: WiredTheme | null }>> = ({ theme, children }) => (
    <WiredPaletteContext.Provider value={theme}>
        <WiredSurfaceContext.Provider value={theme?.palette.body ?? WIRED_SURFACE_COLOR}>{children}</WiredSurfaceContext.Provider>
    </WiredPaletteContext.Provider>
);

type WiredTextStyle = 'il_regular' | 'il_button' | 'il_frame_title';

/** Dark palettes draw the white text styles, which have no etching. */
export const wiredTextStyle = (palette: WiredPalette | null, style: WiredTextStyle) => (palette?.dark ? (`${style}_white` as const) : style);

const MENU_SKIN = illuminaListSkin(parseNativeSkin(menuXml));

export const useWiredMenuLook = (): IlluminaMenuLook | undefined => {
    const palette = useWiredPalette();
    const look = wiredPaletteLook(palette);

    if (!palette) return undefined;

    return {
        atlas: wiredPaletteAsset(palette, 'dropmenu', ''),
        skin: MENU_SKIN,
        background: palette.field,
        text: { textStyle: wiredTextStyle(palette, 'il_regular'), overrides: { color: palette.ink } },
        popupClassName: look.className,
        popupStyle: look.style
    };
};

/** The text colours that change between a light and a dark palette. */
export const wiredTones = (palette: WiredPalette | null) =>
    palette?.dark ? { red: 0xff888b, yellow: 0xf2da68, warning: 0xffbd70, limit: 0xff888b } : { red: 0xed3033, yellow: 0x727514, warning: 0xb45f06, limit: 0xcc0000 };

/** A picture that follows the palette of the frame around it. */
export const WiredPaletteImage: FC<{ name: string; light: string; alt: string }> = ({ name, light, alt }) => <img src={wiredPaletteAsset(useWiredPalette(), name, light)} alt={alt} />;

/** The surface of the advanced settings. */
export const WiredAdvancedSurface: FC<PropsWithChildren> = ({ children }) => (
    <WiredSurfaceContext.Provider value={useWiredPalette()?.base ?? WIRED_ADVANCED_SURFACE_COLOR}>{children}</WiredSurfaceContext.Provider>
);

/** The surface of a tinted border box; `light` is its colour in the light look. */
export const WiredPanelSurface: FC<PropsWithChildren<{ light: number }>> = ({ light, children }) => (
    <WiredSurfaceContext.Provider value={useWiredPalette()?.panel ?? light}>{children}</WiredSurfaceContext.Provider>
);
