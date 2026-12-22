import { CSSProperties, FC, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useThemeLookActive } from '../../plugins/useThemeLookActive';
import { compositeAir32RetainedToOpaque, resolveLineMetrics, roundTiesEven } from './Air32NativeTextRenderer';
import { renderCanvasSpacedText, supportsCanvasSpacedText } from './CanvasSpacedText';
import { loadNativeFont, measureNativeText, NativeFontStyle, supportsNativeText } from './NativeFont';
import { useNativeTextSampling, useNativeTextScale } from './NativeTextScale';
import { NativeTextStyleName, nativeTextStyles } from './NativeTextStyles';

/** A drawn raster handed to `onRaster`: the 1x or display-scale canvas, the text it shows and the surface colour it was composited against. */
export interface NativeTextRaster {
    canvas: HTMLCanvasElement;
    text: string;
    background: number;
}

interface NativeTextProps {
    text: string;
    textStyle: NativeTextStyleName;
    /** Native retained glyphs are composited against the actual surface colour. */
    background: number;
    maxWidth?: number;
    leading?: number;
    align?: 'left' | 'center' | 'right';
    overrides?: Partial<NativeFontStyle>;
    className?: string;
    style?: CSSProperties;
    /**
     * Draw the raster at the client's own resolution: always 1x, enlarged by the browser like the native stage (without smoothing on an integer
     * device pixel ratio, smoothed on a fractional one). The default keeps the sharper raster at the next whole display scale.
     */
    nativeResolution?: boolean;
    /** Told when a raster is drawn and, with null, when it is dropped (text change, fallback). Default texts pass nothing. */
    onRaster?: (raster: NativeTextRaster | null) => void;
    /** Keep the raster transparent (straight alpha) for text over a picture or gradient; background is then only the fallback colour. */
    transparent?: boolean;
    /** A fixed text field width (gutters included), as a layout's text window: align then places each line inside it on whole pixels. */
    width?: number;
    /**
     * A label (LabelRenderer) draws its text black and tints it, so its coverage does not follow the text colour the way a text
     * field's does (AIR WIN63-202610201032: the frame caption matches the black raster in white).
     */
    tinted?: boolean;
    /** Hide the text from assistive technology, for an extra copy drawn for another state of the same label. */
    ariaHidden?: boolean;
    /** An auto-sized text window is int(textHeight + 4) high: the fraction is cut, so the box can end inside the last line's raster. */
    truncateHeight?: boolean;
    /** The same for the width, int(textWidth + 4), so a neighbour starts where it starts beside the text window. */
    truncateWidth?: boolean;
    /** A text window's max_lines with overflow_replace: the text is cut after the longest prefix that, followed by the replacement, fits. */
    maxLines?: number;
    overflowReplace?: string;
    /** Size the box like an auto sized text window, int(textHeight + 4) high, and cut the raster there (truncateHeight only trims the layout margin). */
    clipToWindow?: boolean;
}

/** Recolours a black retained raster in place: the coverage stays, the premultiplied colour becomes the tint. */
function tintRetained(retained: Uint8ClampedArray, color: number) {
    const tint = [(color >>> 16) & 255, (color >>> 8) & 255, color & 255];
    for (let offset = 0; offset < retained.length; offset += 4) {
        const alpha = retained[offset + 3];
        for (let channel = 0; channel < 3; channel++) retained[offset + channel] = Math.round((tint[channel] * alpha) / 255);
    }
}

/** The retained raster is premultiplied; a canvas wants straight alpha. */
function unpremultiplyRetained(retained: Uint8ClampedArray) {
    const pixels = new Uint8ClampedArray(retained);
    for (let offset = 0; offset < pixels.length; offset += 4) {
        const alpha = pixels[offset + 3];
        if (alpha === 0 || alpha === 255) continue;
        for (let channel = 0; channel < 3; channel++) pixels[offset + channel] = Math.min(255, Math.round((pixels[offset + channel] * 255) / alpha));
    }
    return pixels;
}

// TextField.wrapText keeps whitespace: a run that does not fit hangs at the end of the line it follows (AIR WIN63-202610201032
// starts the next line with the next word). A word may also break after a hyphen. A long token is split only when a whole empty
// line cannot hold it. Widths come from DefineFont3, never DOM text.
function wrapNativeParagraph(text: string, width: number, measure: (text: string) => number): string[] {
    if (!text) return [''];
    const lines: string[] = [];
    let line = '';
    const fitCharacters = (prefix: string, suffix: string) => {
        let lower = 0,
            upper = suffix.length;
        while (lower < upper) {
            const middle = Math.floor((lower + upper + 1) / 2);
            if (measure(prefix + suffix.slice(0, middle)) <= width) lower = middle;
            else upper = middle - 1;
        }
        return lower;
    };
    for (const token of text.split(/(\s+)/).filter(Boolean).flatMap((part) => (/^\s+$/.test(part) ? [part] : part.split(/(?<=-)(?=.)/)))) {
        let remaining = token;
        while (remaining) {
            if (measure(line + remaining) <= width) {
                line += remaining;
                break;
            }
            if (line) {
                if (/^\s+$/.test(token)) {
                    lines.push(line + remaining);
                    line = '';
                    break;
                }
                lines.push(line);
                line = '';
                continue;
            }
            const count = Math.max(1, fitCharacters('', remaining));
            lines.push(remaining.slice(0, count));
            remaining = remaining.slice(count);
        }
    }
    if (line || !lines.length) lines.push(line);
    return lines;
}

/** A v75 TextField raster, retaining its 2px gutter and accessible DOM text. */
export const NativeText: FC<NativeTextProps> = ({
    text,
    textStyle,
    background,
    maxWidth,
    leading = 0,
    align,
    overrides,
    className,
    style,
    nativeResolution = false,
    onRaster,
    transparent: transparentProp = false,
    width: fixedWidth,
    tinted: tintedProp,
    ariaHidden = false,
    truncateHeight = false,
    truncateWidth = false,
    maxLines,
    overflowReplace = '',
    clipToWindow = false
}) =>
{
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [size, setSize] = useState<{ width: number; height: number; trim?: number; trimWidth?: number }>(null);
    const hasThemeLook = useThemeLookActive();
    const transparent = transparentProp || hasThemeLook;
    const fontStyle = { ...nativeTextStyles[textStyle], ...overrides, background };
    const tinted = tintedProp ?? fontStyle.tinted ?? false;
    const styleKey = JSON.stringify(fontStyle);
    const displayScale = useNativeTextScale();
    const sampling = useNativeTextSampling(nativeResolution);
    const scale = nativeResolution ? 1 : displayScale;
    const onRasterRef = useRef(onRaster);

    // Refreshed before the render effect below runs, like the other callback refs of the code base (never written during render).
    useLayoutEffect(() =>
    {
        onRasterRef.current = onRaster;
    });

    useEffect(() => {
        let disposed = false;
        setSize(null);
        onRasterRef.current?.(null);
        const render = async () => {
            // Bound work before tokenisation or native layout. Oversized messages
            // retain the existing DOM text rather than being truncated.
            if (text.length > 8192 || !Number.isInteger(fontStyle.size) || fontStyle.size < 1 || fontStyle.size > 256) return;

            // An explicit letter spacing is drawn like the official client does it (its glyph renderer refuses spacing): the browser canvas, squeezed to the laid-out width.
            // Only the proven combination takes this branch (see supportsCanvasSpacedText); everything else keeps the native renderer below, spacing ignored as before.
            const spacedStyle = {
                family: fontStyle.family,
                size: fontStyle.size,
                bold: fontStyle.bold,
                italic: fontStyle.italic,
                color: fontStyle.color,
                letterSpacing: fontStyle.letterSpacing ?? 0
            };

            if (
                fontStyle.letterSpacing &&
                supportsCanvasSpacedText(spacedStyle, {
                    background,
                    maxWidth,
                    leading,
                    underline: fontStyle.underline,
                    etched: fontStyle.etchingColor !== undefined || fontStyle.etchingPosition !== undefined
                })
            ) {
                const spaced = await renderCanvasSpacedText(text, spacedStyle, scale).catch(() => null);

                if (disposed || !canvasRef.current) return;

                if (spaced) {
                    const canvas = canvasRef.current;

                    canvas.width = spaced.canvas.width;
                    canvas.height = spaced.canvas.height;
                    const context = canvas.getContext('2d');

                    context.drawImage(spaced.canvas as CanvasImageSource, 0, 0);
                    // White text on black is the coverage itself: for a transparent field it becomes the alpha of white.
                    if (transparent) {
                        const image = context.getImageData(0, 0, canvas.width, canvas.height);

                        for (let offset = 0; offset < image.data.length; offset += 4) {
                            image.data[offset + 3] = image.data[offset];
                            image.data[offset] = image.data[offset + 1] = image.data[offset + 2] = 255;
                        }

                        context.putImageData(image, 0, 0);
                    }
                    setSize({ width: spaced.width, height: spaced.height });
                    onRasterRef.current?.({ canvas, text, background });

                    return;
                }
            }

            const loaded = await loadNativeFont(fontStyle);
            if (disposed || !supportsNativeText(loaded.font, text.replace(/[\r\n]/g, ''))) return;
            const measure = (value: string) => measureNativeText(loaded.font, value, fontStyle);
            const width = maxWidth === undefined ? Infinity : Math.max(1, maxWidth - 4);
            const wrapText = (value: string) => value.split(/\r\n|\r|\n/).flatMap((paragraph) => wrapNativeParagraph(paragraph, width, measure));
            let lines = wrapText(text);

            if (maxLines && lines.length > maxLines) {
                let low = 0;
                let high = text.length;

                while (low < high) {
                    const middle = Math.floor((low + high + 1) / 2);

                    if (wrapText(text.slice(0, middle) + overflowReplace).length <= maxLines) low = middle;
                    else high = middle - 1;
                }

                lines = wrapText(text.slice(0, low) + overflowReplace);
            }
            const metrics = resolveLineMetrics(loaded.font.swfFont, fontStyle.size, fontStyle.antiAliasType === 'normal');
            const lineHeight = metrics.textHeight + leading;
            // TextField puts every line's baseline on a whole pixel: round(2 + ascent + index * lineHeight) (AIR WIN63-202610201032).
            const lineOffset = (index: number) => roundTiesEven(2 + metrics.ascent + index * lineHeight) - roundTiesEven(2 + metrics.ascent);
            // The underline of line n sits on floor(2 + ascent + n * lineHeight + size / 10), with the ascent and line height not rounded to twips.
            const { metrics: units, emSquare } = loaded.font.swfFont;
            const underlineRow = (index: number) =>
                Math.floor(2 + ((units.ascent + index * (units.ascent + units.descent)) / emSquare + 0.1) * fontStyle.size + index * leading);
            const underlineShift = (index: number) => underlineRow(index) - roundTiesEven(2 + metrics.ascent + index * lineHeight) - 1;
            let textWidth = 0;
            for (const line of lines) textWidth = Math.max(textWidth, measure(line));
            const fieldWidth = fixedWidth ?? Math.ceil(textWidth) + 4;
            const fieldHeight = Math.ceil(lines.length * lineHeight) + 4;
            // Keep the native text fallback for unsupported or excessively large fields.
            if (fieldWidth * fieldHeight > 2 * 1024 * 1024) return;
            // Layout stays in CSS pixels; the raster is drawn at the display scale (see NativeTextScale),
            // as wide as the lines measure at that size.
            const scaledStyle = { ...fontStyle, size: fontStyle.size * scale };
            const pixelWidth =
                fixedWidth === undefined
                    ? Math.max(fieldWidth * scale, ...lines.map((line) => Math.ceil(measureNativeText(loaded.font, line, scaledStyle)) + 4 * scale))
                    : fieldWidth * scale;
            const pixelHeight = fieldHeight * scale;
            const pixels = new Uint8ClampedArray(pixelWidth * pixelHeight * 4);
            lines.forEach((line, index) =>
                loaded.renderer.render(line, {
                    size: fontStyle.size * scale,
                    color: tinted ? 0 : (fontStyle.color ?? 0),
                    antiAliasType: fontStyle.antiAliasType ?? 'advanced',
                    gridFitType: 'pixel',
                    thickness: fontStyle.thickness ?? 0,
                    sharpness: fontStyle.sharpness ?? 0,
                    kerning: fontStyle.kerning ?? true,
                    fontStyle: fontStyle.italic ? 'italic' : 'normal',
                    stageQuality: 'high',
                    renderingPipeline: 'habbo-retained',
                    etchingColor: fontStyle.etchingColor,
                    etchingPosition: fontStyle.etchingPosition,
                    textDecoration: fontStyle.underline ? 'underline' : null,
                    // Each line gets a local surface view: the native renderer's
                    // etching pass is relative to that surface, not target.offsetY.
                    target: {
                        pixels: pixels.subarray(lineOffset(index) * scale * pixelWidth * 4),
                        width: pixelWidth,
                        height: pixelHeight - lineOffset(index) * scale,
                        underlineShift: underlineShift(index) * scale,
                        // The space a wrapped line hangs at its end does not count for alignment (AIR WIN63-202610201032).
                        offsetX:
                            align === 'center'
                                ? Math.round((pixelWidth - 4 * scale - measureNativeText(loaded.font, line.trimEnd(), scaledStyle)) / 2)
                                : align === 'right'
                                    ? Math.round(pixelWidth - 4 * scale - measureNativeText(loaded.font, line.trimEnd(), scaledStyle))
                                    : 0
                    }
                })
            );
            if (disposed || !canvasRef.current) return;
            const canvas = canvasRef.current;
            canvas.width = pixelWidth;
            canvas.height = pixelHeight;
            if (tinted) tintRetained(pixels, fontStyle.color ?? 0);
            const composited = transparent
                ? unpremultiplyRetained(pixels)
                : compositeAir32RetainedToOpaque(pixels, [(background >>> 16) & 255, (background >>> 8) & 255, background & 255, 255]);
            canvas.getContext('2d').putImageData(new ImageData(composited, pixelWidth, pixelHeight), 0, 0);
            setSize({ width: pixelWidth / scale, height: fieldHeight, trim: fieldHeight - Math.floor(lines.length * lineHeight + 4), trimWidth: fixedWidth === undefined ? Math.ceil(textWidth) - Math.floor(textWidth) : 0 });
            onRasterRef.current?.({ canvas, text, background });
        };
        render().catch((error) => {
            if (!disposed) console.warn('Native text rendering failed', error);
        });
        return () => {
            disposed = true;
        };
    }, [text, textStyle, styleKey, maxWidth, leading, align, scale, transparent, fixedWidth, tinted, maxLines, overflowReplace]);

    return (
        <span
            aria-hidden={ariaHidden || undefined}
            className={className}
            data-native-text={size ? textStyle : 'fallback'}
            style={{ display: 'inline-block', verticalAlign: 'top', position: 'relative', width: size?.width, height: size?.height, ...(clipToWindow && size ? { height: size.height - (size.trim ?? 0), overflow: 'hidden' } : {}), ...(align ? { textAlign: align } : {}), ...(truncateWidth && size?.trimWidth ? { marginRight: -size.trimWidth } : {}), ...style }}
        >
            <canvas
                ref={canvasRef}
                aria-hidden="true"
                style={{ display: size ? 'block' : 'none', width: size?.width, height: size?.height, marginBottom: truncateHeight && size?.trim ? -size.trim : undefined, imageRendering: nativeResolution ? sampling : scale > 1 ? 'auto' : 'pixelated' }}
            />
            <span
                style={
                    size
                        ? { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'pre' }
                        : { lineHeight: 'normal', whiteSpace: 'pre-wrap' }
                }
            >
                {text}
            </span>
        </span>
    );
};
