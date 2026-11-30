import { WiredFxBitmap } from './WiredFxAssets';
import { readWiredFxExtra, WiredFxExtra } from './WiredFxColor';
import { WiredFxBlendMode, WiredFxClipRect, WiredFxComposer, wiredFxClipRect } from './WiredFxComposer';
import { resolveWiredFxBarIconLayout, resolveWiredFxIconAlignment, WiredFxConfiguredIcon, WiredFxIconLayout } from './WiredFxIcon';
import { WiredFxRendererContext } from './WiredFxRenderer';

/** Shared parts of the AIR bar renderers: VariableFxBarSliceUtils, VariableFxSegmentedProgress and VariableFxColorUtils.scaleRgbValueInHsv. */
export interface WiredFxBarLayout {
    fillHeight: number;
    fillWidth: number;
    fillX: number;
    fillY: number;
    height: number;
    sliceLeftWidth: number;
    sliceRightWidth: number;
    width: number;
}

export interface WiredFxBarOverlay {
    blendMode: WiredFxBlendMode;
    layer: WiredFxBitmap;
}

export const WIRED_FX_MAX_SEGMENTS = 100;

export const resolveWiredFxBackgroundSliceLeftWidth = (layout: WiredFxBarLayout): number => Math.max(0, Math.trunc(layout.fillX) + Math.trunc(layout.sliceLeftWidth));

export const resolveWiredFxBackgroundSliceRightWidth = (layout: WiredFxBarLayout): number =>
    Math.max(0, Math.trunc(layout.width) - Math.trunc(layout.fillX) - Math.trunc(layout.fillWidth) + Math.trunc(layout.sliceRightWidth));

/** The "segments" extra, capped at 100, or null when it is missing, not a number or not positive. */
export const resolveWiredFxSegmentOverride = (extra: WiredFxExtra): number | null => {
    const value = readWiredFxExtra(extra, 'segments');

    if (value === null || value.length === 0) return null;

    const parsed = Number(value);

    if (!Number.isFinite(parsed)) return null;

    const segments = parsed | 0;

    if (segments <= 0) return null;

    return Math.min(WIRED_FX_MAX_SEGMENTS, segments);
};

export const resolveWiredFxSegmentCount = (widthName: string, extra: WiredFxExtra, resolveDefault: (widthName: string) => number): number =>
    resolveWiredFxSegmentOverride(extra) ?? Math.trunc(resolveDefault(widthName));

export const resolveWiredFxDefaultSegmentCount = (widthName: string): number => {
    switch (widthName) {
        case 'extra_small':
            return 3;
        case 'small':
            return 4;
        case 'large':
            return 8;
        case 'extra_large':
            return 10;
        default:
            return 6;
    }
};

const clampByte = (value: number): number => (value <= 0 ? 0 : value >= 255 ? 255 : Math.trunc(value));

const resolveHue = (red: number, green: number, blue: number, max: number, delta: number): number => {
    if (delta === 0) return 0;
    if (max === red) return 60 * (((green - blue) / delta) % 6);
    if (max === green) return 60 * ((blue - red) / delta + 2);

    return 60 * ((red - green) / delta + 4);
};

const rgbFromHueSection = (section: number, chroma: number, x: number): [number, number, number] => {
    if (section < 1) return [chroma, x, 0];
    if (section < 2) return [x, chroma, 0];
    if (section < 3) return [0, chroma, x];
    if (section < 4) return [0, x, chroma];
    if (section < 5) return [x, 0, chroma];

    return [chroma, 0, x];
};

/** Scales the HSV value (brightness) of a colour and keeps its hue and saturation. */
export const scaleWiredFxRgbValueInHsv = (rgb: number, scale: number): number => {
    const red = ((rgb >>> 16) & 0xff) / 255;
    const green = ((rgb >>> 8) & 0xff) / 255;
    const blue = (rgb & 0xff) / 255;
    const max = Math.max(red, green, blue);
    const delta = max - Math.min(red, green, blue);
    const hue = ((resolveHue(red, green, blue, max, delta) % 360) + 360) % 360;
    const saturation = max === 0 ? 0 : delta / max;
    const value = Math.max(0, Math.min(1, max * scale));
    const chroma = value * saturation;
    const section = hue / 60;
    const x = chroma * (1 - Math.abs((section % 2) - 1));
    const m = value - chroma;
    const [r, g, b] = rgbFromHueSection(section, chroma, x);

    return ((clampByte(Math.floor((r + m) * 255)) << 16) | (clampByte(Math.floor((g + m) * 255)) << 8) | clampByte(Math.floor((b + m) * 255))) >>> 0;
};

export const requireWiredFxBarLayer = (context: WiredFxRendererContext, barName: string, name: string): WiredFxBitmap => {
    const bitmap = context.assetProvider ? context.assetProvider.getBitmapData(name) : null;

    if (!bitmap) throw new Error(`Missing Variable FX ${barName} layer '${name}'.`);

    return bitmap;
};

export const resolveWiredFxBarIconOverlayLayout = (context: WiredFxRendererContext, layout: WiredFxBarLayout, icon: WiredFxConfiguredIcon | null): WiredFxIconLayout =>
    resolveWiredFxBarIconLayout(layout.width, layout.height, icon, resolveWiredFxIconAlignment(context));

export const resolveWiredFxBarFillClip = (filledWidth: number, layout: WiredFxBarLayout, iconLayout: WiredFxIconLayout): WiredFxClipRect =>
    wiredFxClipRect(iconLayout.contentX + Math.trunc(layout.fillX), iconLayout.contentY + Math.trunc(layout.fillY), filledWidth, layout.fillHeight);

export const prebakeWiredFxBarBackground = (bitmap: WiredFxBitmap, background: WiredFxBitmap, layout: WiredFxBarLayout, iconLayout: WiredFxIconLayout): void => {
    const composer = new WiredFxComposer(bitmap);

    composer.clear(0);
    composer.drawThreeSlice(
        background,
        resolveWiredFxBackgroundSliceLeftWidth(layout),
        resolveWiredFxBackgroundSliceRightWidth(layout),
        layout.width,
        iconLayout.contentX,
        iconLayout.contentY,
        'normal',
        255
    );
};

/** Lighting and darkening passes; metallic colours get them twice. */
export const resolveWiredFxShadingOverlays = (lighting: WiredFxBitmap, darkening: WiredFxBitmap, isMetallic: boolean): WiredFxBarOverlay[] =>
    isMetallic
        ? [
              { blendMode: 'add', layer: lighting },
              { blendMode: 'multiply', layer: darkening },
              { blendMode: 'add', layer: lighting },
              { blendMode: 'multiply', layer: darkening }
          ]
        : [
              { blendMode: 'multiply', layer: darkening },
              { blendMode: 'add', layer: lighting }
          ];
