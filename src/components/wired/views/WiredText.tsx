import { FC, useContext, useLayoutEffect, useRef, useState } from 'react';
import { Text } from '../../../common';
import { NativeText } from '../../../common/native-text/NativeText';
import { measureSubpixelText, SubpixelText } from '../../../common/native-text/SubpixelText';
import { useThemeLookActive } from '../../../plugins/useThemeLookActive';
import { useWiredNative } from './WiredNativeContext';
import { useWiredPalette, wiredTextStyle, wiredTones } from './WiredPaletteContext';
import { WIRED_SOFT_TEXT_COLOR, WiredSurfaceContext } from './WiredSurface';

export { WIRED_ADVANCED_SURFACE_COLOR, WIRED_SOFT_TEXT_COLOR, WIRED_SURFACE_COLOR, WiredSurfaceContext } from './WiredSurface';

export interface WiredTextProps {
    text: string;
    bold?: boolean;
    soft?: boolean;
    color?: number;
    /** A colour with a light and a dark value. */
    tone?: keyof ReturnType<typeof wiredTones>;
    underline?: boolean;
    /** TextParam wrap mode: lines break at the width the layout gives the text field. */
    wrap?: boolean;
    /** Beside another field: the box ends where the text window ends. */
    beside?: boolean;
    className?: string;
}

/** The il_regular text_view / text_bold_view of wired_style_illumina, drawn by the native glyph renderer. */
export const WiredText: FC<WiredTextProps> = ({ text, bold = false, soft = false, color, tone, underline = false, wrap = false, beside = false, className = '' }) =>
{
    const isNative = useWiredNative();
    const palette = useWiredPalette();
    const background = useContext(WiredSurfaceContext);
    const boxRef = useRef<HTMLSpanElement>(null);
    const [width, setWidth] = useState<number>(undefined);

    useLayoutEffect(() =>
    {
        if (!isNative || !wrap || !boxRef.current) return;

        const element = boxRef.current;
        const observer = new ResizeObserver(() => setWidth(Math.floor(element.getBoundingClientRect().width)));

        observer.observe(element);
        setWidth(Math.floor(element.getBoundingClientRect().width));

        return () => observer.disconnect();
    }, [isNative, wrap]);

    // Only the Illumina frame draws il_regular; the other styles keep their own text.
    if (!isNative) return <Text bold={bold} className={className} underline={underline} variant={soft ? 'gray' : 'black'} wrap={wrap}>{text}</Text>;

    const textColor = color ?? (tone ? wiredTones(palette)[tone] : soft ? (palette?.soft ?? WIRED_SOFT_TEXT_COLOR) : palette?.ink);
    const native = (
        <NativeText
            className={wrap ? '' : `volt-wired__native-text ${className}`}
            background={background}
            maxWidth={wrap ? width : undefined}
            overrides={{ bold, underline, ...(textColor === undefined ? null : { color: textColor }) }}
            text={text}
            textStyle={wiredTextStyle(palette, 'il_regular')}
            transparent
            truncateWidth={beside}
        />
    );

    if (!wrap) return native;

    return (
        <span ref={boxRef} className={`volt-wired__native-text volt-wired__native-text--wrap ${className}`}>
            {width !== undefined && native}
        </span>
    );
};

// Ubuntu 11: the 2px gutter plus the ascent, and the ascent plus the descent.
const FIRST_BASELINE = 12.25;
const LINE_HEIGHT = 12.34;
const ETCHING = 'drop-shadow(0 1px 0 rgba(255, 255, 255, 0.698))';

/** A wrapped il_regular text with autoSize "center": AIR draws a centred field on sub-pixel pens, not on whole pixels. A theme gets the plain text. */
export const WiredCenteredText: FC<{ text: string; bold?: boolean; color?: number; maxLines?: number }> = ({ text, bold = false, color, maxLines = Infinity }) =>
{
    const isNative = useWiredNative();
    const palette = useWiredPalette();
    const hasThemeLook = useThemeLookActive();
    const background = useContext(WiredSurfaceContext);
    const boxRef = useRef<HTMLSpanElement>(null);
    const [field, setField] = useState<{ width: number; lines: string[] }>({ width: 0, lines: [] });
    const textStyle = bold ? 'u_bold_11' : 'u_regular_11';

    useLayoutEffect(() =>
    {
        const box = boxRef.current;

        if (!isNative || !box) return;

        let current = 0;
        const layout = async () =>
        {
            const run = ++current;
            const width = Math.floor(box.getBoundingClientRect().width);
            const lines: string[] = [];

            for (const word of text.split(' '))
            {
                const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;

                if (lines.length && (await measureSubpixelText(textStyle, joined)) <= width - 4) lines[lines.length - 1] = joined;
                else lines.push(word);
            }

            if (run === current) setField({ width, lines: lines.slice(0, maxLines) });
        };
        const observer = new ResizeObserver(() => void layout());

        observer.observe(box);

        return () =>
        {
            current = -1;
            observer.disconnect();
        };
    }, [hasThemeLook, isNative, maxLines, text, textStyle]);

    if (!isNative) return <Text bold={bold} className="text-center" wrap>{text}</Text>;
    if (hasThemeLook) return <WiredText wrap bold={bold} color={color} text={text} />;

    return (
        <span ref={boxRef} className="volt-wired__native-text" style={{ position: 'relative', width: '100%', height: Math.floor(Math.max(1, field.lines.length) * LINE_HEIGHT + 4), marginBottom: 0 }}>
            {field.lines.map((line, index) => (
                <SubpixelText key={index} transparent align="paragraph" background={background} color={color ?? palette?.ink ?? 0} style={{ position: 'absolute', left: 0, top: Math.round(FIRST_BASELINE + index * LINE_HEIGHT) - Math.round(FIRST_BASELINE), filter: palette?.dark ? undefined : ETCHING }} text={line} textStyle={textStyle} width={field.width} />
            ))}
        </span>
    );
};
