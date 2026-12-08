import { resolveLineMetrics } from '../../../../common/native-text/Air32NativeTextRenderer';
import { measureNativeText, NativeFontStyle, supportsNativeText } from '../../../../common/native-text/NativeFont';
import { nativeTextStyles } from '../../../../common/native-text/NativeTextStyles';
import { NativeFont } from '../../../../common/native-text/NativeTextTypes';
import { multiplyColorChannel } from '../../../mod-tools/native/NativeSkinView';

export const LABEL_BUBBLE_BASE_WIDTH = 142;
export const LABEL_BUBBLE_BASE_HEIGHT = 80;
export const LABEL_SKIN_INSET = 6;
export const LABEL_INPUT_X = 15;
export const LABEL_INPUT_Y = 15;
export const LABEL_INPUT_MIN_WIDTH = 100;
export const LABEL_INPUT_MAX_WIDTH = 220;
export const LABEL_INPUT_MIN_HEIGHT = 50;
export const LABEL_INPUT_MAX_HEIGHT = 250;
export const LABEL_TEXT_FIELD_PADDING = 4;
export const LABEL_MAX_CHARS = 1000;
export const LABEL_PLACEHOLDER_WIDTH = 104;
export const LABEL_PLACEHOLDER_HEIGHT = 110;
export const LABEL_PLACEHOLDER_OPACITY = 0.5;
export const LABEL_SCROLLBAR_Y = 16;
export const LABEL_SCROLLBAR_WIDTH = 9;
export const LABEL_SCROLLBAR_MIN_THUMB_HEIGHT = 9;
export const LABEL_POINTER_WIDTH = 13;
export const LABEL_POINTER_HEIGHT = 9;
export const LABEL_HOVER_BLEND = 0.7;
export const LABEL_ANCHOR_GAP = 4;

const FALLBACK_LINE_HEIGHT = 12.3;
const FALLBACK_FONT = '400 11px HabboAirUbuntu, AirUbuntu, UbuntuRegular, sans-serif';

export const LABEL_TEXT_STYLE: NativeFontStyle = {
    ...nativeTextStyles.u_regular,
    size: 11,
    color: 0xffffff
};

export interface FurnitureLabelLayout {
    inputWidth: number;
    inputHeight: number;
    bubbleWidth: number;
    bubbleHeight: number;
    pointerLeft: number;
    pointerTop: number;
    scrollbarLeft: number;
    scrollbarTop: number;
    scrollbarHeight: number;
    wordWrap: boolean;
    needsScroll: boolean;
    contentHeight: number;
    lineHeight: number;
    usesNativeText: boolean;
}

let fallbackContext: CanvasRenderingContext2D | null = null;

const measureFallbackText = (value: string): number =>
{
    if (!value) return 0;

    if (!fallbackContext && typeof document !== 'undefined')
    {
        const canvas = document.createElement('canvas');

        fallbackContext = canvas.getContext('2d');
    }

    if (!fallbackContext) return value.length * 6;

    fallbackContext.font = FALLBACK_FONT;

    return fallbackContext.measureText(value).width;
};

const wrapParagraph = (text: string, width: number, measure: (value: string) => number): string[] =>
{
    if (!text) return [''];

    const lines: string[] = [];
    let line = '';

    const fitCharacters = (suffix: string) =>
    {
        let lower = 0;
        let upper = suffix.length;

        while (lower < upper)
        {
            const middle = Math.floor((lower + upper + 1) / 2);

            if (measure(suffix.slice(0, middle)) <= width) lower = middle;
            else upper = middle - 1;
        }

        return lower;
    };

    for (const token of text.split(/(\s+)/).filter(Boolean))
    {
        let remaining = token;

        while (remaining)
        {
            if (measure(line + remaining) <= width)
            {
                line += remaining;
                break;
            }

            if (line)
            {
                if (/^\s+$/.test(token))
                {
                    lines.push(line + remaining);
                    line = '';
                    break;
                }

                lines.push(line);
                line = '';
                continue;
            }

            const count = Math.max(1, fitCharacters(remaining));

            lines.push(remaining.slice(0, count));
            remaining = remaining.slice(count);
        }
    }

    if (line || !lines.length) lines.push(line);

    return lines;
};

/** Interior fill RGB of the tinted bubble skin (`mid_center` in `habbo_skin_ubuntu_png` is RGB 186, 184, 180). */
export const getFurnitureLabelFillColor = (bubbleColor: number): number =>
{
    const red = multiplyColorChannel(186, (bubbleColor >> 16) & 255);
    const green = multiplyColorChannel(184, (bubbleColor >> 8) & 255);
    const blue = multiplyColorChannel(180, bubbleColor & 255);

    return (red << 16) | (green << 8) | blue;
};

export const measureFurnitureLabelLayout = (text: string, font: NativeFont | null): FurnitureLabelLayout =>
{
    const stripped = text.replace(/[\r\n]/g, '');
    const usesNativeText = font !== null && supportsNativeText(font, stripped);
    const measure = usesNativeText ? (value: string) => measureNativeText(font, value, LABEL_TEXT_STYLE) : measureFallbackText;
    const lineHeight = usesNativeText ? resolveLineMetrics(font.swfFont, LABEL_TEXT_STYLE.size, false).textHeight : FALLBACK_LINE_HEIGHT;

    const paragraphs = text.split(/\r\n|\r|\n/);
    let maxLineWidth = 0;

    for (const paragraph of paragraphs)
    {
        maxLineWidth = Math.max(maxLineWidth, measure(paragraph));
    }

    const rawWidth = Math.ceil(maxLineWidth) + LABEL_TEXT_FIELD_PADDING;
    const wordWrap = rawWidth > LABEL_INPUT_MAX_WIDTH;
    const inputWidth = Math.max(LABEL_INPUT_MIN_WIDTH, Math.min(LABEL_INPUT_MAX_WIDTH, rawWidth));

    const wrappedLines = wordWrap ? paragraphs.flatMap((paragraph) => wrapParagraph(paragraph, LABEL_INPUT_MAX_WIDTH - LABEL_TEXT_FIELD_PADDING, measure)) : paragraphs;
    const contentHeight = Math.ceil(wrappedLines.length * lineHeight) + LABEL_TEXT_FIELD_PADDING;
    const needsScroll = contentHeight > LABEL_INPUT_MAX_HEIGHT;
    const inputHeight = Math.max(LABEL_INPUT_MIN_HEIGHT, Math.min(LABEL_INPUT_MAX_HEIGHT, contentHeight));

    const bubbleWidth = LABEL_BUBBLE_BASE_WIDTH + (inputWidth - LABEL_INPUT_MIN_WIDTH);
    const bubbleHeight = LABEL_BUBBLE_BASE_HEIGHT + (inputHeight - LABEL_INPUT_MIN_HEIGHT);

    return {
        inputWidth,
        inputHeight,
        bubbleWidth,
        bubbleHeight,
        pointerLeft: Math.floor(bubbleWidth / 2) - Math.floor(LABEL_POINTER_WIDTH / 2),
        pointerTop: bubbleHeight - LABEL_POINTER_HEIGHT,
        scrollbarLeft: inputWidth + 21,
        scrollbarTop: LABEL_SCROLLBAR_Y,
        scrollbarHeight: inputHeight - 2,
        wordWrap,
        needsScroll,
        contentHeight,
        lineHeight,
        usesNativeText
    };
};
