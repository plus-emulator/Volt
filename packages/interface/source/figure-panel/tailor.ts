import type { SavedFigure } from '@volt/world';
import type { ChosenFigure } from './chosen-figure.ts';
import type { FigureColor, FigureRules, Garment } from './figure-rules.ts';

const ANY_GENDER = 'U';

export interface Wearer {
  readonly isClubMember: boolean;
  readonly ownedGarmentIds: ReadonlySet<number>;
}

interface ColorChoice {
  readonly position: number;
  readonly colorId: number;
}

export class Tailor {
  readonly #rules: FigureRules;
  readonly #wearer: Wearer;

  constructor(rules: FigureRules, wearer: Wearer) {
    this.#rules = rules;
    this.#wearer = wearer;
  }

  get types(): readonly string[] {
    return [...this.#rules.keys()];
  }

  canWear({ isClubOnly }: Garment | FigureColor): boolean {
    return this.#wearer.isClubMember || !isClubOnly;
  }

  canOmit(type: string, gender: string): boolean {
    const requirement = `${gender}${this.#wearer.isClubMember ? 1 : 0}`;
    return !this.#rules.get(type)?.requirements.includes(requirement);
  }

  listGarments(type: string, gender: string): readonly Garment[] {
    const garments = this.#rules.get(type)?.garments ?? [];
    return garments.filter(
      (garment) =>
        (garment.gender === gender || garment.gender === ANY_GENDER) &&
        (!garment.isSold || this.#wearer.ownedGarmentIds.has(garment.id)),
    );
  }

  listColors(type: string): readonly FigureColor[] {
    return this.#rules.get(type)?.colors ?? [];
  }

  countColors(type: string, { garmentIds }: ChosenFigure): number {
    const garmentId = garmentIds.get(type);
    return this.#rules.get(type)?.garments.find(({ id }) => id === garmentId)?.colorCount ?? 0;
  }

  describe(figure: ChosenFigure): SavedFigure {
    const garments = this.types
      .filter((type) => figure.garmentIds.has(type))
      .map((type) => this.describeGarment(type, figure));
    return { figure: garments.join('.'), gender: figure.gender };
  }

  describeGarment(type: string, figure: ChosenFigure): string {
    const colorIds = figure.colorIds.get(type) ?? [];
    return [type, figure.garmentIds.get(type), ...colorIds.slice(0, this.countColors(type, figure))].join('-');
  }

  chooseGarment(figure: ChosenFigure, type: string, garmentId: number): ChosenFigure {
    const garmentIds = new Map(figure.garmentIds).set(type, garmentId);
    const chosenFigure = { ...figure, garmentIds };
    return this.#fillColors(chosenFigure, type, this.countColors(type, chosenFigure));
  }

  omitGarment(figure: ChosenFigure, type: string): ChosenFigure {
    const garmentIds = new Map(figure.garmentIds);
    garmentIds.delete(type);
    return { ...figure, garmentIds };
  }

  chooseColor(figure: ChosenFigure, type: string, { colorId, position }: ColorChoice): ChosenFigure {
    const filledFigure = this.#fillColors(figure, type, position + 1);
    const colorIds = (filledFigure.colorIds.get(type) ?? []).with(position, colorId);
    return { ...figure, colorIds: new Map(figure.colorIds).set(type, colorIds) };
  }

  changeGender(figure: ChosenFigure, gender: string): ChosenFigure {
    let changedFigure: ChosenFigure = { ...figure, gender };
    for (const type of this.types) {
      const garments = this.listGarments(type, gender);
      const garmentId = figure.garmentIds.get(type);
      const isMissing = garmentId === undefined && !this.canOmit(type, gender);
      const isUnfit = garmentId !== undefined && !garments.some(({ id }) => id === garmentId);
      const substitute = garments.findLast((garment) => this.canWear(garment) && !garment.isSold);
      if (substitute && (isMissing || isUnfit)) changedFigure = this.chooseGarment(changedFigure, type, substitute.id);
    }
    return changedFigure;
  }

  hasClubParts(figure: ChosenFigure): boolean {
    return this.types.some((type) => this.#findClubGarment(figure, type) || this.#hasClubColor(figure, type));
  }

  stripClubParts(figure: ChosenFigure): ChosenFigure {
    let strippedFigure = figure;
    for (const type of this.types) {
      if (this.#findClubGarment(strippedFigure, type)) strippedFigure = this.#replaceGarment(strippedFigure, type);
      if (this.#hasClubColor(strippedFigure, type)) strippedFigure = this.#replaceClubColors(strippedFigure, type);
    }
    return strippedFigure;
  }

  #findClubGarment(figure: ChosenFigure, type: string): Garment | undefined {
    const garmentId = figure.garmentIds.get(type);
    return this.#rules.get(type)?.garments.find((garment) => garment.id === garmentId && !this.canWear(garment));
  }

  #hasClubColor(figure: ChosenFigure, type: string): boolean {
    const colorIds = new Set((figure.colorIds.get(type) ?? []).slice(0, this.countColors(type, figure)));
    return this.listColors(type).some((color) => colorIds.has(color.id) && !this.canWear(color));
  }

  #replaceGarment(figure: ChosenFigure, type: string): ChosenFigure {
    if (this.canOmit(type, figure.gender)) return this.omitGarment(figure, type);
    const substitute = this.listGarments(type, figure.gender).find(
      (garment) => this.canWear(garment) && !garment.isSold,
    );
    return substitute ? this.chooseGarment(figure, type, substitute.id) : this.omitGarment(figure, type);
  }

  #replaceClubColors(figure: ChosenFigure, type: string): ChosenFigure {
    const colors = this.listColors(type);
    const plainId = colors.find((color) => this.canWear(color))?.id ?? 0;
    const colorIds = (figure.colorIds.get(type) ?? []).map((colorId) =>
      colors.some((color) => color.id === colorId && !this.canWear(color)) ? plainId : colorId,
    );
    return { ...figure, colorIds: new Map(figure.colorIds).set(type, colorIds) };
  }

  #fillColors(figure: ChosenFigure, type: string, colorCount: number): ChosenFigure {
    const knownIds = figure.colorIds.get(type) ?? [];
    const plainId = this.listColors(type)[0]?.id ?? 0;
    const missingIds = Array.from({ length: Math.max(0, colorCount - knownIds.length) }, () => plainId);
    return { ...figure, colorIds: new Map(figure.colorIds).set(type, [...knownIds, ...missingIds]) };
  }
}
