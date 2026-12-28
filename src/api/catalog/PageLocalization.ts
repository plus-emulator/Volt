import { hotelText } from '../../plugins/hotelTexts';
import { GetConfigurationValue } from '../volt';
import { IPageLocalization } from './IPageLocalization';

export class PageLocalization implements IPageLocalization {
    private _images: string[];
    private _texts: string[];
    private _areHotelTexts: boolean;

    /** Pass false for texts that contain words of a player, such as a search. */
    constructor(images: string[], texts: string[], areHotelTexts: boolean = true) {
        this._images = images;
        this._texts = texts;
        this._areHotelTexts = areHotelTexts;
    }

    public getText(index: number): string {
        let message = this._texts[index] || '';

        if (this._areHotelTexts) message = hotelText(message);

        if (message && message.length) message = message.replace(/\r\n|\r|\n/g, '<br />');

        return message;
    }

    public get textCount(): number {
        return this._texts.length;
    }

    public getImage(index: number): string {
        const imageName = this._images[index] || '';

        if (!imageName || !imageName.length) return null;

        // Already a full URL (any extension) -> use it directly.
        if (/^https?:\/\//i.test(imageName)) return imageName;

        let assetUrl = GetConfigurationValue<string>('catalog.asset.image.url');

        // The template forces ".gif" (.../%name%.gif). If the image name
        // already carries its own extension (png/jpg/webp/gif), don't append
        // the forced .gif so non-gif catalog images work too.
        if (/\.[a-z0-9]+$/i.test(imageName)) assetUrl = assetUrl.replace(/\.gif(?=$|\?)/i, '');

        assetUrl = assetUrl.replace('%name%', imageName);

        return assetUrl;
    }
}
