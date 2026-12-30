import type { ShapeFinder } from '../catalogue-controls.ts';

export const BOX_NAMES: Readonly<Record<number, string>> = {
  0: 'Royal box',
  1: 'Imperial box',
  2: 'Glamor box',
  3: 'Cardboard box',
  4: 'Steel box',
  5: 'Ice cube box',
  6: 'Wooden box',
  8: 'Valentines box',
};

export const RIBBON_NAMES: Readonly<Record<number, string>> = {
  0: 'Red silk knot ribbon',
  1: 'Golden silk knot ribbon',
  2: 'Blue silk knot ribbon',
  3: 'Pink bow',
  4: 'Green bow',
  5: 'White bow',
  6: 'Plain ribbon',
  7: 'Organic ribbon',
  8: 'Suspenders',
  9: 'Chains',
  10: 'No decoration',
};

export const listPaperColors = (boxTypeIds: readonly number[], findShape: ShapeFinder) =>
  boxTypeIds.flatMap((boxTypeId, position) => {
    const hexCode = findShape({ products: [{ kind: 'floor', typeId: boxTypeId }] })?.color;
    return hexCode ? [{ boxTypeId, hexCode, name: `Colour ${position + 1}` }] : [];
  });
