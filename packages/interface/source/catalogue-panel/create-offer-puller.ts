import { type CatalogueOffer, type CataloguePage, canPlaceOffers, findSingleProduct, type Room } from '@volt/world';
import type { CatalogueControls, WarehouseControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import type { GroupChoice } from './choose-group.ts';
import { findRoomRefusal, isFull } from './find-placement-refusal.ts';
import { findPurchaseObstacle } from './find-purchase-obstacle.ts';
import { hasRequestField } from './request-field.tsx';

interface PullSources {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
  readonly groupChoice?: GroupChoice;
}

const UNDRAGGABLE_LAYOUTS: ReadonlySet<CataloguePage['layout']> = new Set(['sold_ltd_items', 'badge_display']);

const pullFromWarehouse = ({ isChoosing, room, take, warehouse }: WarehouseControls, offer: CatalogueOffer): void => {
  if (!isChoosing() && !isFull(warehouse) && !findRoomRefusal(room)) take(offer, true);
};

const isPlaceable = (room: Room): boolean => room.visit.phase === 'inside' && canPlaceOffers(room);

const canBuyAtOnce = ({ groupChoice, page: { layout } }: PullSources): boolean =>
  !UNDRAGGABLE_LAYOUTS.has(layout) && !hasRequestField(layout) && (!groupChoice || groupChoice.group() !== undefined);

export const createOfferPuller = (
  props: PullSources,
  paint: (offer: CatalogueOffer) => CatalogueOffer,
): ((offer: CatalogueOffer) => void) => {
  const isClubMember = followSource(props.controls.club.club, ({ membership }) => (membership?.minutesLeft ?? 0) > 0);
  const canPull = (offer: CatalogueOffer): boolean =>
    findSingleProduct(offer) !== undefined && !findPurchaseObstacle(offer, isClubMember());
  return (offer) => {
    const { placement, warehouse } = props.controls;
    if (warehouse) pullFromWarehouse(warehouse, paint(offer));
    else if (isPlaceable(placement.room) && canBuyAtOnce(props) && canPull(offer)) {
      void placement.carry(paint(offer), props.groupChoice?.group());
    }
  };
};
