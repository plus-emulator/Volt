import { WiredFxBitmap } from './WiredFxAssets';
import { readWiredFxExtra } from './WiredFxColor';
import type { WiredFxRendererContext } from './WiredFxRenderer';

/** Ports of AIR VariableFxIconOverlayLayout and VariableFxConfiguredIcon. */
export interface WiredFxIconPlacement {
    x: number;
    y: number;
}

export interface WiredFxIconLayout {
    contentX: number;
    contentY: number;
    frameWidth: number;
    frameHeight: number;
    hasIcon: boolean;
    placements: WiredFxIconPlacement[];
    iconX: number;
    iconY: number;
}

export interface WiredFxIconLayoutInput {
    alignment?: string;
    contentWidth: number;
    contentHeight: number;
    contentYOffsetPx?: number;
    iconWidth: number;
    iconHeight: number;
    iconOffsetX?: number;
    iconOffsetY?: number;
    overlapPx: number;
}

export interface WiredFxConfiguredIcon {
    bitmapData: WiredFxBitmap;
    name: string;
    offsetX: number;
    offsetY: number;
}

export const WIRED_FX_BAR_ICON_OVERLAP_PX = 5;
export const WIRED_FX_BAR_ICON_CONTENT_Y_OFFSET_PX = 2;

export const resolveWiredFxIconLayout = (input: WiredFxIconLayoutInput): WiredFxIconLayout => {
    const contentWidth = Math.max(0, Math.trunc(input.contentWidth));
    const contentHeight = Math.max(0, Math.trunc(input.contentHeight));
    const iconWidth = Math.max(0, Math.trunc(input.iconWidth));
    const iconHeight = Math.max(0, Math.trunc(input.iconHeight));
    const overlap = Math.trunc(input.overlapPx);
    const contentYOffset = Math.trunc(input.contentYOffsetPx ?? 0);
    const offsetX = Math.trunc(input.iconOffsetX ?? 0);
    const offsetY = Math.trunc(input.iconOffsetY ?? 0);
    const alignment = input.alignment ?? 'left';
    const hasIcon = iconWidth > 0 && iconHeight > 0;

    if (!hasIcon) {
        return { contentX: 0, contentY: 0, frameWidth: contentWidth, frameHeight: contentHeight, hasIcon, placements: [], iconX: 0, iconY: 0 };
    }

    const reserved = Math.max(0, iconWidth - overlap);
    const contentX = alignment === 'right' ? 0 : reserved;
    const rowHeight = Math.max(contentHeight, iconHeight);
    const contentY = Math.max(0, Math.trunc((rowHeight - contentHeight) / 2) + contentYOffset);
    const iconY = Math.trunc((rowHeight - iconHeight) / 2) + offsetY;
    const leftIcon = { x: offsetX, y: iconY };
    const rightIcon = { x: contentX + contentWidth - overlap - offsetX, y: iconY };
    const defaults = alignment === 'right' ? [rightIcon] : alignment === 'double' ? [leftIcon, rightIcon] : [leftIcon];
    const shiftX = Math.max(0, -Math.min(contentX, ...defaults.map((placement) => placement.x)));
    const shiftY = Math.max(0, -Math.min(contentY, ...defaults.map((placement) => placement.y)));
    const placements = defaults.map((placement) => ({ x: placement.x + shiftX, y: placement.y + shiftY }));
    const shiftedX = contentX + shiftX;
    const shiftedY = contentY + shiftY;

    return {
        contentX: shiftedX,
        contentY: shiftedY,
        frameWidth: Math.max(shiftedX + contentWidth, ...placements.map((placement) => placement.x + iconWidth)),
        frameHeight: Math.max(shiftedY + contentHeight, ...placements.map((placement) => placement.y + iconHeight)),
        hasIcon,
        placements,
        iconX: placements[0].x,
        iconY: placements[0].y
    };
};

/** The icon the config names, or null when it names none. A missing sprite throws, as in AIR. */
export const resolveWiredFxConfiguredIcon = (context: WiredFxRendererContext): WiredFxConfiguredIcon | null => {
    const name = readWiredFxExtra(context.config.extra, 'icon');

    if (!name) return null;

    const assetName = `variablefx_icon_${name.replace(/\./g, '_')}`;
    const bitmapData = context.assetProvider.getBitmapData(assetName);

    if (!bitmapData) throw new Error(`Missing Variable FX icon layer '${assetName}'.`);

    const [offsetX, offsetY] = context.assetProvider.iconOffset(name);

    return { bitmapData, name, offsetX, offsetY };
};

export const resolveWiredFxIconAlignment = (context: WiredFxRendererContext): string => {
    const alignment = readWiredFxExtra(context.config.extra, 'icon_alignment');

    return alignment === 'right' || alignment === 'double' ? alignment : 'left';
};

export const resolveWiredFxBarIconLayout = (
    contentWidth: number,
    contentHeight: number,
    icon: WiredFxConfiguredIcon | null,
    alignment = 'left',
    contentYOffsetPx = WIRED_FX_BAR_ICON_CONTENT_Y_OFFSET_PX
): WiredFxIconLayout =>
    resolveWiredFxIconLayout({
        alignment,
        contentWidth,
        contentHeight,
        contentYOffsetPx,
        iconWidth: icon?.bitmapData.width ?? 0,
        iconHeight: icon?.bitmapData.height ?? 0,
        iconOffsetX: icon?.offsetX ?? 0,
        iconOffsetY: icon?.offsetY ?? 0,
        overlapPx: WIRED_FX_BAR_ICON_OVERLAP_PX
    });
