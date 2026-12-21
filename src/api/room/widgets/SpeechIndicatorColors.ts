import indicatorUrl from '../../../assets/images/chat/speech-visibility-indicator.png';
import shineUrl from '../../../assets/images/chat/speech-visibility-indicator-shine.png';

/** The speech visibility indicator colours, by the index the Wired effect saves and the chat packet carries. */
export const SPEECH_INDICATOR_COLORS: readonly number[] = [0x64b5f6, 0x66cdaa, 0xf3c447, 0xb39ddb, 0xef8f8f, 0xf3a261, 0xdd88bc, 0x4fcbd3, 0xe5e9ef];

export const isSpeechIndicatorColor = (index: number) => Number.isInteger(index) && index >= 0 && index < SPEECH_INDICATOR_COLORS.length;

const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();

        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = src;
    });

const pixelsOf = (image: HTMLImageElement) => {
    const canvas = document.createElement('canvas');

    canvas.width = image.width;
    canvas.height = image.height;

    const context = canvas.getContext('2d');

    context.drawImage(image, 0, 0);

    return context.getImageData(0, 0, image.width, image.height);
};

const indicatorUrls = new Map<number, Promise<string>>();

/** The indicator multiplied by its colour with the shine added on top, keeping the indicator's own alpha. */
export const getSpeechIndicatorUrl = (index: number): Promise<string> => {
    if (!isSpeechIndicatorColor(index)) return Promise.resolve(null);

    let url = indicatorUrls.get(index);

    if (!url) {
        url = Promise.all([loadImage(indicatorUrl), loadImage(shineUrl)]).then(([indicator, shine]) => {
            const base = pixelsOf(indicator);
            const light = pixelsOf(shine);
            const color = SPEECH_INDICATOR_COLORS[index];
            const tint = [(color >> 16) & 255, (color >> 8) & 255, color & 255];
            const data = base.data;

            for (let offset = 0; offset < data.length; offset += 4) {
                const shineAlpha = (light.data[offset + 3] ?? 0) / 255;

                for (let channel = 0; channel < 3; channel++) {
                    const multiplied = (data[offset + channel] * tint[channel]) / 255;

                    data[offset + channel] = Math.min(255, Math.round(multiplied + (light.data[offset + channel] ?? 0) * shineAlpha));
                }
            }

            const canvas = document.createElement('canvas');

            canvas.width = base.width;
            canvas.height = base.height;
            canvas.getContext('2d').putImageData(base, 0, 0);

            return canvas.toDataURL();
        });

        indicatorUrls.set(index, url);
    }

    return url;
};
