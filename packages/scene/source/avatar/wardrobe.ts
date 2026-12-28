import { type JsonObject, readObject, readText } from '../json-object.ts';

const ID_RADIX = 36;
const WHITE = 0xffffff;

export interface FigurePart {
  readonly type: string;
  readonly id: string;
  readonly tint: number;
  readonly bundleName: string | undefined;
}

export class Wardrobe {
  readonly #bundleNames: JsonObject;
  readonly #clothing: JsonObject;
  readonly #palettes: JsonObject;

  constructor(description: unknown) {
    const { bundleNames, clothing, palettes } = readObject(description);
    this.#bundleNames = readObject(bundleNames);
    this.#clothing = readObject(clothing);
    this.#palettes = readObject(palettes);
  }

  dress(figure: string): readonly FigurePart[] {
    const outfits = figure.split('.').map((garment) => this.#findGarment(garment));
    const hiddenTypes = new Set(outfits.flatMap((outfit) => outfit.hiddenTypes));
    return outfits.flatMap(({ parts }) => parts).filter(({ type }) => !hiddenTypes.has(type));
  }

  #findGarment(garment: string): { readonly parts: readonly FigurePart[]; readonly hiddenTypes: readonly string[] } {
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
    return {
      type,
      id,
      tint: type === 'ey' ? WHITE : (tints[Number(colorLayer) - 1] ?? WHITE),
      bundleName: readText(this.#bundleNames[Number.parseInt(bundleNumber, ID_RADIX)], '') || undefined,
    };
  }
}
