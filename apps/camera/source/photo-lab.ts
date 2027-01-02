import { loadImage } from '@volt/hotel/cut-picture.ts';
import { readPhotoEffects } from '@volt/hotel/photo-effects.ts';
import type { PhotoEffect } from '@volt/interface';
import { developPhoto, type PhotoLayer } from '@volt/interface/develop-photo.ts';
import type { CameraJob, ChosenEffect } from './camera-job.ts';

const PICTURE_URL = '/c_images/Habbo-Stories';

export class PhotoLab {
  readonly #canvas = document.createElement('canvas');
  readonly #effects: readonly PhotoEffect[];

  constructor(effectList: string) {
    this.#effects = readPhotoEffects(effectList);
  }

  async develop(photo: HTMLCanvasElement, { effects, isZoomed }: CameraJob): Promise<HTMLCanvasElement> {
    if (effects.length === 0 && !isZoomed) return photo;
    const [image, layers] = await Promise.all([
      loadImage(photo.toDataURL()),
      Promise.all(effects.map((chosen) => this.#loadLayer(chosen))),
    ]);
    this.#canvas.width = photo.width;
    this.#canvas.height = photo.height;
    developPhoto(this.#canvas, { photo: image, layers, isZoomed });
    return this.#canvas;
  }

  async #loadLayer({ name, strength }: ChosenEffect): Promise<PhotoLayer> {
    const effect = this.#effects.find((known) => known.name === name);
    if (!effect) throw new Error(`The photo page does not know the effect ${name}`);
    if (effect.kind === 'color') return { strength, effect };
    return { strength, effect, picture: await loadImage(`${PICTURE_URL}/${name}.png`) };
  }
}
