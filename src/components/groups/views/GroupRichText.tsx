import { FC, useEffect, useState } from 'react';
import { loadNativeFont, measureNativeText } from '../../../common/native-text/NativeFont';
import { resolveLineMetrics } from '../../../common/native-text/Air32NativeTextRenderer';
import { NativeText } from '../../../common/native-text/NativeText';
import { nativeTextStyles } from '../../../common/native-text/NativeTextStyles';

interface RunStyle {
    bold: boolean;
    italic: boolean;
    underline: boolean;
}

interface Run extends RunStyle {
    text: string;
}

interface Segment extends Run {
    x: number;
}

interface Line {
    segments: Segment[];
}

const sameStyle = (a: RunStyle, b: RunStyle) => a.bold === b.bold && a.italic === b.italic && a.underline === b.underline;

const decodeEntities = (text: string) => text.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// An html text field: <b>, <i> and <u> switch the face, <br> breaks the line, any other tag is dropped.
const parseHtml = (html: string): Run[] =>
{
    const runs: Run[] = [];
    const style: RunStyle = { bold: false, italic: false, underline: false };

    for (const token of html.split(/(<\/?[a-z][^>]*>)/i))
    {
        const tag = /^<(\/?)([a-z]+)/i.exec(token);

        if (!tag)
        {
            if (token) runs.push({ text: decodeEntities(token.replace(/\r?\n/g, '')), ...style });
            continue;
        }

        const name = tag[2].toLowerCase();

        if (name === 'b') style.bold = !tag[1];
        else if (name === 'i') style.italic = !tag[1];
        else if (name === 'u') style.underline = !tag[1];
        else if (name === 'br') runs.push({ text: '\n', ...style });
    }

    return runs;
};

interface GroupRichTextProps {
    html: string;
    x: number;
    y: number;
    width: number;
    color?: number;
    /** A flat surface to draw on. Without it black text is multiplied over whatever lies below. */
    background?: number;
    onLayout?: (lineCount: number, lineHeight: number) => void;
}

/** Word-wrapped html text drawn with the v75 raster, one NativeText per styled segment of a line. */
export const GroupRichText: FC<GroupRichTextProps> = ({ html, x, y, width, color, background, onLayout }) =>
{
    const [layout, setLayout] = useState<{ lines: Line[]; lineHeight: number }>(null);

    useEffect(() =>
    {
        if (layout) onLayout?.(layout.lines.length, layout.lineHeight);
    }, [layout, onLayout]);

    useEffect(() =>
    {
        let disposed = false;

        const measure = async () =>
        {
            const base = nativeTextStyles.u_regular;
            const runs = parseHtml(html);
            const fontKey = (style: RunStyle) => `${style.bold}-${style.italic}`;
            const fonts = new Map<string, Awaited<ReturnType<typeof loadNativeFont>>>();

            for (const style of [{ bold: false, italic: false }, { bold: true, italic: false }, ...runs])
            {
                const key = `${style.bold}-${style.italic}`;

                if (!fonts.has(key)) fonts.set(key, await loadNativeFont({ ...base, bold: style.bold, italic: style.italic }));
            }

            const regular = resolveLineMetrics(fonts.get('false-false').font.swfFont, base.size);
            const bold = resolveLineMetrics(fonts.get('true-false').font.swfFont, base.size);
            const lineHeight = Math.max(regular.textHeight, bold.textHeight);
            const rawWidth = (text: string, style: RunStyle) => measureNativeText(fonts.get(fontKey(style)).font, text, { ...base, bold: style.bold, italic: style.italic });
            // Trailing blanks do not count in a measured run, so blanks are measured between two marks.
            const widthOf = (text: string, style: RunStyle) => (/^\s+$/.test(text) ? rawWidth(`|${text}|`, style) - rawWidth('||', style) : rawWidth(text, style));
            const limit = width - 4;
            const lines: Line[] = [{ segments: [] }];
            let cursor = 0;

            for (const run of runs)
            {
                for (const word of run.text.split(/(\s+|\n)/).filter(Boolean))
                {
                    if (word === '\n')
                    {
                        lines.push({ segments: [] });
                        cursor = 0;
                        continue;
                    }

                    const wordWidth = widthOf(word, run);
                    const isSpace = /^\s+$/.test(word);

                    if (!isSpace && cursor > 0 && cursor + wordWidth > limit)
                    {
                        lines.push({ segments: [] });
                        cursor = 0;
                    }

                    // A space that wrapped to a new line is dropped.
                    if (isSpace && cursor === 0 && lines.length > 1) continue;

                    const line = lines[lines.length - 1];
                    const last = line.segments[line.segments.length - 1];

                    if (last && sameStyle(last, run)) last.text += word;
                    else line.segments.push({ ...run, text: word, x: cursor });

                    cursor += wordWidth;
                }
            }

            // Each run advances by its own measured width (blanks included), as the glyph advances sum within a run.
            for (const line of lines)
            {
                let advance = 0;

                for (const segment of line.segments)
                {
                    segment.x = advance;
                    advance += rawWidth(`${segment.text}|`, segment) - rawWidth('|', segment);
                }
            }

            if (!disposed) setLayout({ lines, lineHeight });
        };

        measure().catch((error) => console.warn('Native text layout failed', error));

        return () =>
        {
            disposed = true;
        };
    }, [html, width]);

    // html fields place line n at floor(n * line height + 0.65) (measured on the v75 created window).
    // The segments stay direct children of the window so that their multiply blend reaches the frame fill.
    return (
        <>
            {layout?.lines.map((line, index) =>
                line.segments.map((segment) => (
                    <NativeText
                        key={`${index}-${segment.x}`}
                        background={background ?? 0xffffff}
                        overrides={{ bold: segment.bold, italic: segment.italic, underline: segment.underline, ...(color === undefined ? {} : { color }) }}
                        style={{
                            position: 'absolute',
                            left: x + segment.x,
                            top: y + Math.floor(index * layout.lineHeight + 0.65),
                            zIndex: 1,
                            mixBlendMode: background === undefined ? 'multiply' : undefined
                        }}
                        text={segment.text}
                        textStyle="u_regular"
                    />
                ))
            )}
        </>
    );
};
