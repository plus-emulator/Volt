import type { Renderer } from 'pixi.js';

// AIR sends its sRGB pixel values to the screen without colour management. On a wide-gamut screen,
// labelling the same values as Display P3 makes the browser pass them through unchanged, like AIR.
export const WIDE_GAMUT_SCREEN = '(color-gamut: p3)';

export const showRoomInAirColours = (renderer: Renderer): void => {
    const gl = (renderer as { gl?: WebGLRenderingContext }).gl;
    const screen = window.matchMedia?.(WIDE_GAMUT_SCREEN);

    if (!gl || !('drawingBufferColorSpace' in gl) || !screen) return;

    const apply = () => {
        const colourSpace = screen.matches ? 'display-p3' : 'srgb';

        if (gl.drawingBufferColorSpace !== colourSpace) gl.drawingBufferColorSpace = colourSpace;
    };

    apply();
    screen.addEventListener('change', apply);
};

const relabelledImages = new Map<string, Promise<string>>();

const loadImage = (url: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();

        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = url;
    });

const relabelAsDisplayP3 = async (url: string): Promise<string> => {
    try {
        const image = await loadImage(url);
        const { naturalWidth: width, naturalHeight: height } = image;
        const canvas = document.createElement('canvas');

        canvas.width = width;
        canvas.height = height;

        const source = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });

        source.drawImage(image, 0, 0);

        const pixels = source.getImageData(0, 0, width, height).data;
        const target = document.createElement('canvas');

        target.width = width;
        target.height = height;
        target.getContext('2d', { colorSpace: 'display-p3' }).putImageData(new ImageData(pixels, width, height, { colorSpace: 'display-p3' }), 0, 0);

        const blob = await new Promise<Blob>((resolve) => target.toBlob(resolve));

        return blob ? URL.createObjectURL(blob) : url;
    } catch {
        // Without CORS headers the pixels cannot be read, so the image keeps the browser's colours.
        return url;
    }
};

/** The image with its sRGB values labelled as Display P3, as a blob URL, or the same URL when that fails. */
export const getAirColourImageUrl = (url: string): Promise<string> => {
    let relabelled = relabelledImages.get(url);

    if (!relabelled) {
        relabelled = relabelAsDisplayP3(url);
        relabelledImages.set(url, relabelled);
    }

    return relabelled;
};
