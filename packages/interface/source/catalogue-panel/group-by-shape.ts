import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { type Accessor, createMemo } from 'solid-js';
import type { ShapeFinder } from '../catalogue-controls.ts';
import type { HotelControls } from '../hotel-controls.ts';

const WHITES = new Set(['ffffff', 'fffffe']);
const WAREHOUSE_SHAPE = 'bc_';
const COLOR_LAYOUT = 'default_3x3_color_grouping';

export interface ColoredOffer {
  readonly offer: CatalogueOffer;
  readonly hexCode: string;
  readonly colorNumber: number;
}

interface ShapeGroups {
  readonly cells: readonly CatalogueOffer[];
  readonly colorsByOffer: ReadonlyMap<CatalogueOffer, readonly ColoredOffer[]>;
}

interface ShapeCell {
  readonly position: number;
  readonly canTakeWhite: boolean;
  readonly colors: ColoredOffer[];
}

const addColor = (cells: CatalogueOffer[], cell: ShapeCell, colored: ColoredOffer): void => {
  const hasColor = (hexCode: string) => cell.colors.some((known) => known.hexCode === hexCode);
  if (cell.canTakeWhite && WHITES.has(colored.hexCode)) cells[cell.position] = colored.offer;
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
    const cell = shapeCells.get(found.shape) ?? {
      position: cells.push(offer) - 1,
      canTakeWhite: found.shape.startsWith(WAREHOUSE_SHAPE),
      colors: [],
    };
    shapeCells.set(found.shape, cell);
    addColor(cells, cell, { offer, hexCode: found.color, colorNumber: found.colorNumber });
    colorsByOffer.set(offer, cell.colors);
  }
  for (const { colors } of shapeCells.values()) colors.sort((first, second) => first.colorNumber - second.colorNumber);
  return { cells, colorsByOffer };
};

export const followShapes = (
  props: { readonly page: CataloguePage; readonly controls: Pick<HotelControls, 'catalogue'> },
  offer: Accessor<CatalogueOffer | undefined>,
) => {
  const isGrouped = () => props.page.layout === COLOR_LAYOUT;
  const groups = createMemo<ShapeGroups>(() =>
    isGrouped()
      ? props.controls.catalogue.loadShapeFinder().then((findShape) => groupByShape(props.page.offers, findShape))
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
