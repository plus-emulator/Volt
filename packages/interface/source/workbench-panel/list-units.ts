import type { Ingredient } from '@volt/world';
import type { ShownMaterial } from './create-workshop.ts';
import type { MaterialFinder } from './follow-stock.ts';

const MOST_UNITS = 100;

export const listUnits = (ingredients: readonly Ingredient[], findMaterial: MaterialFinder): readonly ShownMaterial[] =>
  ingredients.flatMap(({ amount, className }) => {
    const material = findMaterial(className);
    return Array.from({ length: Math.min(amount, MOST_UNITS) }, (_unit, position) => ({
      ...material,
      isMissing: position >= material.ownedIds.length,
    }));
  });
