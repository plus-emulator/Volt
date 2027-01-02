import { type CatalogueControls, createWarehouseChoice, type WarehouseCatalogueControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Warehouse } from '@volt/world';
import { type NewFurniturePlacer, readFurniture } from '../interaction/new-furniture.ts';
import type { RoomStage } from './room-stage.ts';

interface WarehouseSources {
  readonly shop: CatalogueControls;
  readonly loadOfferTitles: CatalogueControls['loadOfferTitles'];
  readonly warehouse: Warehouse;
  readonly session: HotelSession;
  readonly stage: Pick<RoomStage, 'builder'>;
}

export const createWarehouseControls = (sources: WarehouseSources): WarehouseCatalogueControls => {
  const { session, shop, warehouse } = sources;
  const { builder } = sources.stage;
  const { answer, ...choice } = createWarehouseChoice();
  const placer: NewFurniturePlacer = {
    placeOnFloor: (chosen, placed) => session.panelCommands.warehouse.placeOnFloor(chosen, placed),
    hang: (chosen, placed) => session.panelCommands.warehouse.hang(chosen, placed),
  };
  return {
    ...shop,
    title: 'builder.catalog.title',
    catalogue: warehouse.stock,
    pages: session.panelCommands.warehouse,
    loadOfferTitles: sources.loadOfferTitles,
    warehouse: {
      ...choice,
      warehouse,
      heldFurniture: builder.heldFurniture,
      hold: (furniture) => builder.carryNew({ furniture, placer }),
      take: (offer, isPlacedOnce = false) => {
        const furniture = readFurniture(offer);
        if (furniture && !answer(furniture)) builder.carryNew({ furniture, isPlacedOnce, placer });
      },
    },
  };
};
