import iconOffsets from '../../../../assets/images/wired/fx/icon-offsets.json';

/** Every bitmap the native Variable FX renderers draw with is a canvas, so its pixels can be read back. */
export type WiredFxBitmap = HTMLCanvasElement;

export interface WiredFxAssetProvider {
    /** Takes the AIR asset name, such as "variablefx_number_blocky_numbers". */
    getBitmapData(name: string): WiredFxBitmap | null;
    iconOffset(icon: string): [number, number];
}

const URLS = import.meta.glob('../../../../assets/images/wired/fx/*.png', { eager: true, import: 'default' }) as Record<string, string>;
const OFFSETS: Record<string, number[]> = iconOffsets;

const assetName = (name: string) => name.replace(/^variablefx_/, '');

const loadBitmap = (url: string) =>
    new Promise<WiredFxBitmap>((resolve, reject) => {
        const image = new Image();

        image.onload = () => {
            const canvas = document.createElement('canvas');

            canvas.width = image.width;
            canvas.height = image.height;
            canvas.getContext('2d').drawImage(image, 0, 0);
            resolve(canvas);
        };
        image.onerror = reject;
        image.src = url;
    });

let provider: WiredFxAssetProvider | null = null;
let loading: Promise<WiredFxAssetProvider> | null = null;

const createProvider = (bitmaps: Map<string, WiredFxBitmap>): WiredFxAssetProvider => ({
    getBitmapData: (name) => bitmaps.get(assetName(name)) ?? null,
    iconOffset: (icon) => [OFFSETS[icon]?.[0] ?? 0, OFFSETS[icon]?.[1] ?? 0]
});

/** The loaded art, or null while it still loads. */
export const wiredFxAssets = (): WiredFxAssetProvider | null => provider;

export const loadWiredFxAssets = (): Promise<WiredFxAssetProvider> => {
    if (provider) return Promise.resolve(provider);

    if (!loading) {
        loading = Promise.all(
            Object.entries(URLS).map(async ([path, url]) => {
                const name = path.slice(path.lastIndexOf('/') + 1, -'.png'.length);

                return [name, await loadBitmap(url)] as const;
            })
        ).then((entries) => (provider = createProvider(new Map(entries))));
    }

    return loading;
};

export const createWiredFxBitmap = (width: number, height: number): WiredFxBitmap => {
    const canvas = document.createElement('canvas');

    canvas.width = Math.max(0, Math.trunc(width));
    canvas.height = Math.max(0, Math.trunc(height));

    return canvas;
};
