import { BARE_BODY } from '@volt/world';
import { type JsonObject, readObject, readText } from '../json-object.ts';
import { WHITE } from '../sprite.ts';

const ID_RADIX = 36;
const SHARED_BUNDLE = /^hh_human_(?!body)/;
const HELD_ITEM_BUNDLE = 'hh_human_item';
const PLAIN_HELD_ITEM = '1';
export const BODY_BUNDLE = 'hh_human_body';
const BARE_BODY_TINT = 0xfafafa;

export interface EquippedFigure {
  readonly figure: string;
  readonly carriedItemId: number;
  readonly signNumber: number | undefined;
}

export interface FigurePart {
  readonly type: string;
  readonly id: string;
  readonly tint: number;
  readonly bundleName: string;
  readonly alpha: number;
}

const locateGarment = (bundleName: string, id: string): string =>
  SHARED_BUNDLE.test(bundleName) ? `${bundleName}/${id}` : bundleName;

const holdItem = (type: 'ri' | 'li', id: string): FigurePart => ({
  type,
  id,
  tint: WHITE,
  alpha: 1,
  bundleName: locateGarment(HELD_ITEM_BUNDLE, id),
});

const BARE_BODY_PARTS: readonly FigurePart[] = ['bd', 'hd', 'lh', 'rh'].map((type) => ({
  type,
  id: '1',
  tint: BARE_BODY_TINT,
  alpha: 1,
  bundleName: BODY_BUNDLE,
}));

export class Wardrobe {
  readonly #bundleNames: JsonObject;
  readonly #clothing: JsonObject;
  readonly #heldItems: JsonObject;
  readonly #palettes: JsonObject;

  constructor(description: unknown) {
    const { bundleNames, clothing, heldItems, palettes } = readObject(description);
    this.#bundleNames = readObject(bundleNames);
    this.#clothing = readObject(clothing);
    this.#heldItems = readObject(heldItems);
    this.#palettes = readObject(palettes);
  }

  dress({ carriedItemId, figure, signNumber }: EquippedFigure): readonly FigurePart[] {
    const garmentsByType = new Map(figure.split('.').map((garment) => [garment.split('-', 1)[0] ?? '', garment]));
    const garments = [...garmentsByType]
      .filter(([type]) => Object.hasOwn(this.#palettes, type))
      .map(([, garment]) => this.#findGarment(garment));
    const hiddenTypes = new Set(garments.flatMap(({ hiddenTypes: types }) => types));
    return [
      ...garments.flatMap(({ parts }) => parts).filter(({ type }) => !hiddenTypes.has(type)),
      ...(carriedItemId > 0 ? [holdItem('ri', readText(this.#heldItems[carriedItemId], PLAIN_HELD_ITEM))] : []),
      ...(signNumber === undefined ? [] : [holdItem('li', String(signNumber))]),
    ];
  }

  #findGarment(garment: string): { readonly parts: readonly FigurePart[]; readonly hiddenTypes: readonly string[] } {
    if (garment === BARE_BODY) return { parts: BARE_BODY_PARTS, hiddenTypes: [] };
    const [garmentType = '', garmentId = '', ...colorIds] = garment.split('-');
    const [parts = '', hiddenTypes = ''] = readText(this.#clothing[`${garmentType}-${garmentId}`], '').split('/');
    const palette = readObject(this.#palettes[garmentType]);
    const tints = colorIds.map((colorId) => Number.parseInt(readText(palette[colorId], 'ffffff'), 16));
    return {
      parts: parts.split(' ').map((part) => this.#readPart(part, tints)),
      hiddenTypes: hiddenTypes.split(' '),
    };
  }

  #readPart(part: string, tints: readonly number[]): FigurePart {
    const [type = '', id = '', colorLayer = '0', bundleNumber = ''] = part.split('.');
    const bundleName = readText(this.#bundleNames[Number.parseInt(bundleNumber, ID_RADIX)], '') || BODY_BUNDLE;
    return {
      type,
      id,
      tint: type === 'ey' ? WHITE : (tints[Number(colorLayer) - 1] ?? WHITE),
      alpha: 1,
      bundleName: locateGarment(bundleName, id),
    };
  }
}
