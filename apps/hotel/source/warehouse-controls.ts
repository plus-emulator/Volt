import type { CatalogueControls, Contributions, WarehouseCatalogueControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { CatalogueOffer, Room, Warehouse, WarehouseFurniture } from '@volt/world';
import { createSignal } from 'solid-js';
import type { RoomStage } from './room-stage.ts';

interface WarehouseSources {
  readonly shop: CatalogueControls;
  readonly loadOfferTitles: CatalogueControls['loadOfferTitles'];
  readonly warehouse: Warehouse;
  readonly room: Room;
  readonly session: HotelSession;
  readonly stage: Pick<RoomStage, 'carryFromWarehouse' | 'heldFurniture'>;
  readonly questions: Contributions['questions'];
}

interface FurnitureChoice {
  readonly onChoose: (furniture: WarehouseFurniture) => void;
}

const HIDE_ROOM_TEXT =
  'You have no Builders Club membership, so this furniture hides your room from the navigator. Do you want to place it?';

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
      title: 'Hide your room?',
      text: HIDE_ROOM_TEXT,
      acceptTitle: 'Place it',
      declineTitle: 'Cancel',
      field: undefined,
      onAnswer: (answer) =>
        answer === undefined ? warehouse.forgetQuestion() : session.shop.warehouse.hideRoomToPlace(),
    });
  });
};

const readFurniture = ({ id, products }: CatalogueOffer): WarehouseFurniture | undefined => {
  const [product] = products;
  if (product?.kind !== 'floor' && product?.kind !== 'wall') return undefined;
  return { offerId: id, kind: product.kind, typeId: product.typeId, variant: product.variant };
};

export const createWarehouseControls = (sources: WarehouseSources): WarehouseCatalogueControls => {
  const { session, shop, warehouse } = sources;
  const { carryFromWarehouse, heldFurniture } = sources.stage;
  const [choice, setChoice] = createSignal<FurnitureChoice>();
  const stopChoosing = (): void => {
    setChoice(undefined);
  };
  askBeforeHiding(sources);
  return {
    ...shop,
    title: 'Warehouse',
    catalogue: warehouse.stock,
    requestCatalogue: () => session.shop.warehouse.request(),
    openPage: (pageId, chosenOfferId) => session.shop.warehouse.openPage(pageId, chosenOfferId),
    loadOfferTitles: sources.loadOfferTitles,
    warehouse: {
      warehouse,
      room: sources.room,
      heldFurniture,
      isChoosing: () => choice() !== undefined,
      hold: carryFromWarehouse,
      choose: (onChoose) => {
        setChoice({ onChoose });
        return stopChoosing;
      },
      stopChoosing,
      take: (offer) => {
        const furniture = readFurniture(offer);
        if (!furniture) return;
        const { onChoose = carryFromWarehouse } = choice() ?? {};
        stopChoosing();
        onChoose(furniture);
      },
    },
  };
};
