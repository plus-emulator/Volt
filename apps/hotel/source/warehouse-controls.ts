import type { CatalogueControls, Contributions, WarehouseCatalogueControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { CatalogueOffer, Room, Warehouse, WarehouseFurniture } from '@volt/world';
import { createSignal } from 'solid-js';
import type { NewFurniturePlacer } from './new-furniture.ts';
import type { RoomStage } from './room-stage.ts';

interface WarehouseSources {
  readonly shop: CatalogueControls;
  readonly loadOfferTitles: CatalogueControls['loadOfferTitles'];
  readonly warehouse: Warehouse;
  readonly room: Room;
  readonly session: HotelSession;
  readonly stage: Pick<RoomStage, 'builder'>;
  readonly questions: Contributions['questions'];
}

interface FurnitureChoice {
  readonly onChoose: (furniture: WarehouseFurniture) => void;
}

const askBeforeHiding = ({ questions, session, warehouse }: WarehouseSources): void => {
  let removeQuestion: (() => void) | undefined;
  warehouse.subscribe(() => {
    if (!warehouse.hidingPlacement) {
      removeQuestion?.();
      removeQuestion = undefined;
      return;
    }
    removeQuestion ??= questions.add({
      id: 'hide-room',
      title: { key: 'generic.alert.title' },
      text: { key: 'room.confirm.hide_room' },
      acceptTitle: { key: 'generic.ok' },
      declineTitle: { key: 'generic.cancel' },
      field: undefined,
      onAnswer: (answer) =>
        answer === undefined ? warehouse.forgetQuestion() : session.panelCommands.warehouse.hideRoomToPlace(),
    });
  });
};

export const readFurniture = ({ id, products }: CatalogueOffer): WarehouseFurniture | undefined => {
  const [product] = products;
  if (product?.kind !== 'floor' && product?.kind !== 'wall') return undefined;
  return { offerId: id, kind: product.kind, typeId: product.typeId, variant: product.variant };
};

export const createWarehouseControls = (sources: WarehouseSources): WarehouseCatalogueControls => {
  const { session, shop, warehouse } = sources;
  const { builder } = sources.stage;
  const [choice, setChoice] = createSignal<FurnitureChoice>();
  const stopChoosing = (): void => {
    setChoice(undefined);
  };
  const placer: NewFurniturePlacer = {
    placeOnFloor: (chosen, placed) => session.panelCommands.warehouse.placeOnFloor(chosen, placed),
    hang: (chosen, placed) => session.panelCommands.warehouse.hang(chosen, placed),
  };
  askBeforeHiding(sources);
  return {
    ...shop,
    title: 'builder.catalog.title',
    catalogue: warehouse.stock,
    requestCatalogue: () => session.panelCommands.warehouse.request(),
    openPage: (pageId, chosenOfferId) => session.panelCommands.warehouse.openPage(pageId, chosenOfferId),
    loadOfferTitles: sources.loadOfferTitles,
    warehouse: {
      warehouse,
      room: sources.room,
      heldFurniture: builder.heldFurniture,
      isChoosing: () => choice() !== undefined,
      hold: (furniture) => builder.carryNew({ furniture, placer }),
      choose: (onChoose) => {
        setChoice({ onChoose });
        return stopChoosing;
      },
      stopChoosing,
      take: (offer, isPlacedOnce = false) => {
        const furniture = readFurniture(offer);
        if (!furniture) return;
        const wanted = choice();
        stopChoosing();
        if (wanted) wanted.onChoose(furniture);
        else builder.carryNew({ furniture, isPlacedOnce, placer });
      },
    },
  };
};
