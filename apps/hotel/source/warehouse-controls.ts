import type { CatalogueControls, Contributions } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { CatalogueOffer, Warehouse } from '@volt/world';
import type { RoomBuilder } from './room-builder.ts';

interface WarehouseSources {
  readonly shop: CatalogueControls;
  readonly warehouse: Warehouse;
  readonly session: HotelSession;
  readonly carryFromWarehouse: RoomBuilder['carryFromWarehouse'];
  readonly questions: Contributions['questions'];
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
      onAnswer: (answer) => (answer === undefined ? warehouse.forgetQuestion() : session.warehouse.hideRoomToPlace()),
    });
  });
};

export const createWarehouseControls = (sources: WarehouseSources): CatalogueControls => {
  const { carryFromWarehouse, session, shop, warehouse } = sources;
  askBeforeHiding(sources);
  return {
    ...shop,
    title: 'Warehouse',
    catalogue: warehouse.stock,
    requestCatalogue: () => session.warehouse.request(),
    openPage: (pageId) => session.warehouse.openPage(pageId),
    warehouse: {
      warehouse,
      place: ({ id, products }: CatalogueOffer) => {
        const [product] = products;
        if (product?.kind === 'floor' || product?.kind === 'wall') {
          carryFromWarehouse({ offerId: id, kind: product.kind, typeId: product.typeId, variant: product.variant });
        }
      },
    },
  };
};
