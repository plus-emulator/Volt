import type { TextReplacer, WarehouseCatalogueControls } from '@volt/interface';
import type { PluginWarehouse, WarehousePage } from '@volt/plugin-api';
import type { CatalogueNode, CatalogueOffer, WarehouseFurniture } from '@volt/world';
import type { PluginRun } from './plugin-run.ts';

const LONGEST_WAIT = 15_000;

interface StockQuestion<Value> {
  readonly read: () => Value | undefined;
  readonly ask: () => void;
}

const listPages = (
  { children, isVisible, offerIds, pageId, title }: CatalogueNode,
  showText: TextReplacer['show'],
): readonly WarehousePage[] => [
  ...(isVisible && pageId >= 0 && offerIds.length > 0 ? [{ id: pageId, title: showText(title), offerIds }] : []),
  ...children.flatMap((child) => listPages(child, showText)),
];

const readSingleFurniture = ({ id, products }: CatalogueOffer): readonly WarehouseFurniture[] => {
  const [product] = products;
  if (products.length !== 1 || (product?.kind !== 'floor' && product?.kind !== 'wall')) return [];
  return [{ offerId: id, kind: product.kind, typeId: product.typeId, variant: product.variant }];
};

const createStockReader =
  (run: PluginRun, { catalogue }: WarehouseCatalogueControls) =>
  <Value>({ ask, read }: StockQuestion<Value>): Promise<Value> => {
    const known = read();
    if (known !== undefined) return Promise.resolve(known);
    const { promise, reject, resolve } = Promise.withResolvers<Value>();
    const unsubscribe = catalogue.subscribe(() => {
      const answer = read();
      if (answer === undefined) return;
      resolve(answer);
      stopWaiting();
    });
    const timer = setTimeout(() => stopWaiting(), LONGEST_WAIT);
    const stopWaiting = run.keep(() => {
      unsubscribe();
      clearTimeout(timer);
      reject(new Error('The warehouse did not answer'));
    });
    ask();
    return promise;
  };

const createChooser = (run: PluginRun, { warehouse }: WarehouseCatalogueControls): PluginWarehouse['choose'] => {
  let stopChoosing: (() => void) | undefined;
  return (onChoose) => {
    stopChoosing?.();
    const finish = run.protect(onChoose);
    stopChoosing = run.keep(
      warehouse.choose((furniture) => {
        stopChoosing?.();
        finish(furniture);
      }),
    );
    return stopChoosing;
  };
};

export const createPluginWarehouse = (
  run: PluginRun,
  controls: WarehouseCatalogueControls,
  showText: TextReplacer['show'],
): PluginWarehouse => {
  const { catalogue, loadOfferTitles, pages, warehouse } = controls;
  const readStock = createStockReader(run, controls);
  return {
    heldFurniture: warehouse.heldFurniture,
    hold: (furniture) => run.keep(warehouse.hold(furniture)),
    choose: createChooser(run, controls),
    loadOfferTitles,
    loadPages: () =>
      readStock({ read: () => catalogue.nodes?.flatMap((node) => listPages(node, showText)), ask: pages.request }),
    loadPageFurniture: (pageId) =>
      readStock({
        read: () => (catalogue.page?.id === pageId ? catalogue.page.offers.flatMap(readSingleFurniture) : undefined),
        ask: () => pages.openPage(pageId),
      }),
  };
};
