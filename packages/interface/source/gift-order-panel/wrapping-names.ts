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

const PAPER_COLORS: Readonly<Record<number, { readonly name: string; readonly hexCode: string }>> = {
  3372: { name: 'Red', hexCode: '993333' },
  3373: { name: 'White', hexCode: 'e5f4fc' },
  3374: { name: 'Orange', hexCode: 'e94d07' },
  3375: { name: 'Pink', hexCode: 'ff6e9c' },
  3376: { name: 'Apricot', hexCode: 'ff913e' },
  3377: { name: 'Yellow', hexCode: 'd4bf00' },
  3378: { name: 'Green', hexCode: '5aa619' },
  3379: { name: 'Turquoise', hexCode: '279f9e' },
  3380: { name: 'Blue', hexCode: '0098dd' },
  3381: { name: 'Grey', hexCode: '727387' },
};

export const listPaperColors = (boxTypeIds: readonly number[]) =>
  boxTypeIds.flatMap((boxTypeId) => {
    const color = PAPER_COLORS[boxTypeId];
    return color ? [{ boxTypeId, ...color }] : [];
  });
