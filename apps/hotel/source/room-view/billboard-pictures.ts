import type { LayerPicture } from '@volt/scene';
import { type Billboard, type FloorFurniture, readBillboard } from '@volt/world';
import { cutPicture } from './cut-picture.ts';
import { isFullWebAddress } from '../hotel-files/web-address.ts';

const MOST_PIXELS_OF_IMAGE = 2 ** 24;
const MOST_PIXELS_IN_ROOM = 2 ** 23;

type LoadingPicture = Promise<LayerPicture | undefined>;

const openStrangerImage = async (url: string): Promise<HTMLImageElement> => {
  const { promise, reject, resolve } = Promise.withResolvers<unknown>();
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.referrerPolicy = 'no-referrer';
  image.addEventListener('load', resolve);
  image.addEventListener('error', () => reject(new Error(`${url} is not a picture`)));
  image.src = url;
  await promise;
  return image;
};

export class BillboardPictures {
  readonly #namesByFurniture = new Map<number, string>();
  readonly #pictures = new Map<string, LoadingPicture>();
  readonly #pixelCounts = new Map<string, number>();

  find(furniture: FloorFurniture): LoadingPicture | undefined {
    const billboard = readBillboard(furniture);
    if (!isFullWebAddress(billboard.imageUrl)) {
      this.forget(furniture.id);
      return undefined;
    }
    const { imageUrl, isMirrored, isUpsideDown, scale } = billboard;
    const name = [imageUrl, isMirrored, isUpsideDown, scale].join();
    this.#namesByFurniture.set(furniture.id, name);
    return this.#pictures.get(name) ?? this.#remember(name, billboard);
  }

  forget(furnitureId: number): void {
    this.#namesByFurniture.delete(furnitureId);
  }

  #remember(name: string, billboard: Billboard): LoadingPicture {
    const picture = this.#load(name, billboard).catch(() => undefined);
    this.#pictures.set(name, picture);
    void this.#forgetRefusal(name, picture);
    return picture;
  }

  async #forgetRefusal(name: string, picture: LoadingPicture): Promise<void> {
    const isRefused = (await picture) === undefined;
    if (isRefused && this.#pictures.get(name) === picture) this.#pictures.delete(name);
  }

  async #load(name: string, { imageUrl, isMirrored, isUpsideDown, scale }: Billboard): LoadingPicture {
    const image = await openStrangerImage(imageUrl.replace(/^http:/i, 'https:'));
    const width = Math.round(image.width * scale);
    const height = Math.round(image.height * scale);
    if (image.width * image.height > MOST_PIXELS_OF_IMAGE || !this.#hasRoomFor(width * height)) return undefined;
    this.#pixelCounts.set(name, width * height);
    await image.decode();
    return cutPicture({ width, height }, (context) => {
      context.translate(isMirrored ? width : 0, isUpsideDown ? height : 0);
      context.scale(isMirrored ? -scale : scale, isUpsideDown ? -scale : scale);
      context.drawImage(image, 0, 0);
    });
  }

  #hasRoomFor(pixelCount: number): boolean {
    if (this.#countPixels() + pixelCount > MOST_PIXELS_IN_ROOM) this.#forgetReplaced();
    return this.#countPixels() + pixelCount <= MOST_PIXELS_IN_ROOM;
  }

  #countPixels(): number {
    return this.#pixelCounts.values().reduce((sum, count) => sum + count, 0);
  }

  #forgetReplaced(): void {
    const shownNames = new Set(this.#namesByFurniture.values());
    for (const name of this.#pictures.keys()) {
      if (shownNames.has(name)) continue;
      this.#pictures.delete(name);
      this.#pixelCounts.delete(name);
    }
  }
}
