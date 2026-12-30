import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { type Accessor, createMemo } from 'solid-js';
import type { CatalogueControls, ShapeFinder } from '../catalogue-controls.ts';

const WHITES = new Set(['ffffff', 'fffffe']);
const COLOR_LAYOUT = 'default_3x3_color_grouping';

export interface ColoredOffer {
  readonly offer: CatalogueOffer;
  readonly hexCode: string;
}

interface ShapeGroups {
  readonly cells: readonly CatalogueOffer[];
  readonly colorsByOffer: ReadonlyMap<CatalogueOffer, readonly ColoredOffer[]>;
}

interface ShapeCell {
  readonly position: number;
  readonly colors: ColoredOffer[];
}

const addColor = (cells: CatalogueOffer[], cell: ShapeCell, colored: ColoredOffer): void => {
  const hasColor = (hexCode: string) => cell.colors.some((known) => known.hexCode === hexCode);
  const isFirstWhite = WHITES.has(colored.hexCode) && !cell.colors.some(({ hexCode }) => WHITES.has(hexCode));
  if (isFirstWhite) cells[cell.position] = colored.offer;
  if (!hasColor(colored.hexCode)) cell.colors.push(colored);
};

const groupByShape = (offers: readonly CatalogueOffer[], findShape: ShapeFinder): ShapeGroups => {
  const cells: CatalogueOffer[] = [];
  const shapeCells = new Map<string, ShapeCell>();
  const colorsByOffer = new Map<CatalogueOffer, readonly ColoredOffer[]>();
  for (const offer of offers) {
    const found = findShape(offer);
    if (!found) {
      cells.push(offer);
      continue;
    }
    const cell = shapeCells.get(found.shape) ?? { position: cells.push(offer) - 1, colors: [] };
    shapeCells.set(found.shape, cell);
    addColor(cells, cell, { offer, hexCode: found.color });
    colorsByOffer.set(offer, cell.colors);
  }
  return { cells, colorsByOffer };
};

export const followShapes = (
  props: { readonly page: CataloguePage; readonly controls: CatalogueControls },
  offer: Accessor<CatalogueOffer | undefined>,
) => {
  const isGrouped = () => props.page.layout === COLOR_LAYOUT;
  const groups = createMemo<ShapeGroups>(() =>
    isGrouped()
      ? props.controls.loadShapeFinder().then((findShape) => groupByShape(props.page.offers, findShape))
      : { cells: props.page.offers, colorsByOffer: new Map() },
  );
  const findColors = (shown: CatalogueOffer | undefined) => (shown ? groups().colorsByOffer.get(shown) : undefined);
  return {
    isGrouped,
    cells: () => groups().cells,
    shownColors: () => findColors(offer()) ?? [],
    showChosen: (cell: CatalogueOffer): CatalogueOffer => {
      const colors = findColors(cell);
      const chosen = offer();
      return colors && chosen && findColors(chosen) === colors ? chosen : cell;
    },
  };
};
