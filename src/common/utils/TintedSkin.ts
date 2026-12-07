import { CSSProperties, useEffect, useState } from 'react';
import shinyDefault from '../../assets/images/habbo-skin/slices/button-shiny-default.png';
import shinyDisabled from '../../assets/images/habbo-skin/slices/button-shiny-disabled.png';
import shinyHover from '../../assets/images/habbo-skin/slices/button-shiny-hover.png';
import shinyPressed from '../../assets/images/habbo-skin/slices/button-shiny-pressed.png';
import frameBase from '../../assets/images/habbo-skin/slices/frame-ubuntu-3-base.png';
import frameTouch44 from '../../assets/images/habbo-skin/touch/frame-touch-44.png';
import frameTouch48 from '../../assets/images/habbo-skin/touch/frame-touch-48.png';
import { IsTouchLayout, useVoltLayout } from '../../api/touch';
import { getThemeImage, THEME_IMAGES } from '../../plugins/themeImages';
import { useThemeImagesRevision } from '../../plugins/useThemeImagesRevision';

const tintedSkins = new Map<string, Promise<string>>();

/**
 * A skin bitmap coloured the way AIR colours a skinned window (core/window/graphics/renderer/BitmapSkinRenderer.as:65-75): every RGB channel is
 * multiplied by the window colour, alpha is kept. `rows` limits the colouring to the top rows (frame_3 only colours its 33px title).
 */
export const TintSkinImage = (src: string, color: number, rows: number = -1): Promise<string> =>
{
    const key = `${ src }|${ color }|${ rows }`;
    let tinted = tintedSkins.get(key);

    if (tinted) return tinted;

    tinted = new Promise<string>((resolve, reject) =>
    {
        const image = new Image();

        image.onload = () =>
        {
            const canvas = document.createElement('canvas');

            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;

            const context = canvas.getContext('2d');

            if (!context) return reject(new Error('no 2d context'));

            context.drawImage(image, 0, 0);

            const data = context.getImageData(0, 0, canvas.width, canvas.height);
            const pixels = data.data;
            const red = (color >> 16) & 0xff;
            const green = (color >> 8) & 0xff;
            const blue = color & 0xff;
            const lastRow = rows < 0 ? canvas.height : Math.min(rows, canvas.height);

            for (let index = 0; index < lastRow * canvas.width * 4; index += 4)
            {
                pixels[index] = Math.floor((pixels[index] * red) / 255);
                pixels[index + 1] = Math.floor((pixels[index + 1] * green) / 255);
                pixels[index + 2] = Math.floor((pixels[index + 2] * blue) / 255);
            }

            context.putImageData(data, 0, 0);
            resolve(canvas.toDataURL('image/png'));
        };
        image.onerror = () => reject(new Error(`could not load ${ src }`));

        // A theme image from another address, such as a development server, must allow CORS, or the canvas cannot read it.
        if (new URL(src, window.location.href).origin !== window.location.origin) image.crossOrigin = 'anonymous';

        image.src = src;
    });

    tinted.catch(() => tintedSkins.delete(key));
    tintedSkins.set(key, tinted);

    return tinted;
};

/** The CSS url() of a tinted skin bitmap, or null until it is ready. */
export const useTintedSkin = (src: string, color: number, rows: number = -1): string =>
{
    const [url, setUrl] = useState<string>(null);

    useEffect(() =>
    {
        let current = true;

        setUrl(null);

        if (!src || color === null || color === undefined || isNaN(color)) return;

        TintSkinImage(src, color & 0xffffff, rows)
            .then((dataUrl) => current && setUrl(`url("${ dataUrl }")`))
            .catch(() => current && setUrl(null));

        return () =>
        {
            current = false;
        };
    }, [src, color, rows]);

    return url;
};

/**
 * The style of a window frame in its own colour: the grey frame, or the one of the theme, multiplied by `color`.
 * Only the title rows are coloured. Undefined until the frame is ready, or when `color` is null.
 * Touch layouts without a theme frame colour the touch frames, because their title is taller.
 */
export const useTintedFrame = (color: number | null, isShown = true): CSSProperties | undefined =>
{
    useThemeImagesRevision();

    const theme = getThemeImage('window.frame.base');
    const slice = theme?.slice ?? THEME_IMAGES['window.frame.base'].slice;
    const isTouchFrame = IsTouchLayout(useVoltLayout()) && !theme;
    const wantsFrame = isShown && color !== null;
    const url = useTintedSkin(wantsFrame && !isTouchFrame ? theme?.url ?? frameBase : null, color, slice[0]);
    const touch44 = useTintedSkin(wantsFrame && isTouchFrame ? frameTouch44 : null, color, 44);
    const touch48 = useTintedSkin(wantsFrame && isTouchFrame ? frameTouch48 : null, color, 48);

    if (isTouchFrame) return touch44 && touch48 ? ({ '--volt-card-frame-touch-44': touch44, '--volt-card-frame-touch-48': touch48 } as CSSProperties) : undefined;

    if (!url) return undefined;

    return {
        '--volt-card-frame-3': url,
        '--volt-card-frame-3-slice': slice.join(' '),
        '--volt-card-frame-3-width': slice.map(size => `${ size }px`).join(' ')
    } as CSSProperties;
};

/**
 * The four states of the shiny button, the grey skin or the one of the theme, multiplied by `color`. `border` holds the border
 * sizes of the theme image and is empty without a theme image.
 */
export const useTintedShinyButton = (color: number) =>
{
    useThemeImagesRevision();

    const image = (state: '' | '.hover' | '.pressed' | '.disabled', standard: string) => getThemeImage(`button.shiny${ state }`)?.url ?? standard;
    const normal = useTintedSkin(image('', shinyDefault), color);
    const hover = useTintedSkin(image('.hover', shinyHover), color);
    const pressed = useTintedSkin(image('.pressed', shinyPressed), color);
    const disabled = useTintedSkin(image('.disabled', shinyDisabled), color);
    const slice = getThemeImage('button.shiny')?.slice;
    const border: CSSProperties = slice
        ? { borderWidth: slice.map(size => `${ size }px`).join(' '), borderImageSlice: `${ slice.join(' ') } fill`, borderImageWidth: slice.map(size => `${ size }px`).join(' ') }
        : {};

    return { normal, hover, pressed, disabled, border };
};
