import { createEffect, onCleanup, type Accessor } from 'solid-js';
import { type CatalogueOffer, type CataloguePage, canPlaceOffers, findSingleProduct, type Room } from '@volt/world';
import type { WarehouseControls } from '../catalogue-controls.ts';
import type { GroupChoice } from './choose-group.ts';
import { findRoomRefusal, isFull } from './find-placement-refusal.ts';
import { followClubNeed } from './follow-club-need.ts';
import { isSoldOut } from './limited-supply.tsx';
import { hasRequestField } from './request-field.tsx';
import type { HotelControls } from '../hotel-controls.ts';

interface PullSources {
  readonly page: Pick<CataloguePage, 'layout'>;
  readonly controls: Pick<HotelControls, 'catalogue' | 'club' | 'room'>;
  readonly groupChoice?: GroupChoice;
}

const UNDRAGGABLE_LAYOUTS: ReadonlySet<CataloguePage['layout']> = new Set(['sold_ltd_items', 'badge_display']);

const pullFromWarehouse = (
  { isChoosing, take, warehouse }: WarehouseControls,
  room: Room,
  offer: CatalogueOffer,
): void => {
  if (!isChoosing() && !isFull(warehouse) && !findRoomRefusal(room)) take(offer, true);
};

const isPlaceable = (room: Room): boolean => room.visit.phase === 'inside' && canPlaceOffers(room);

const canBuyAtOnce = ({ groupChoice, page: { layout } }: PullSources): boolean =>
  !UNDRAGGABLE_LAYOUTS.has(layout) && !hasRequestField(layout) && (!groupChoice || groupChoice.group() !== undefined);

export const createOfferPuller = (
  props: PullSources,
  paint: (offer: CatalogueOffer) => CatalogueOffer,
  chosenOffer: Accessor<CatalogueOffer | undefined>,
): ((offer: CatalogueOffer) => void) => {
  const needsClub = followClubNeed(props.controls.club.club);
  const canPull = (offer: CatalogueOffer): boolean =>
    findSingleProduct(offer) !== undefined && !isSoldOut(offer) && !needsClub(offer);
  const nameCargo = (offer: CatalogueOffer | undefined): string | undefined =>
    offer && canBuyAtOnce(props) && canPull(offer) ? `${offer.id}/${props.groupChoice?.group()?.id}` : undefined;
  let pulledCargo: string | undefined;
  const letGo = (): void => {
    if (pulledCargo !== undefined) props.controls.catalogue.placement.finish(false);
    pulledCargo = undefined;
  };
  createEffect(
    () => nameCargo(chosenOffer()),
    (cargo) => {
      if (cargo !== pulledCargo) letGo();
    },
  );
  onCleanup(letGo);
  return (offer) => {
    const { room } = props.controls;
    const { placement, warehouse } = props.controls.catalogue;
    if (warehouse) pullFromWarehouse(warehouse, room, paint(offer));
    else if (isPlaceable(room) && canBuyAtOnce(props) && canPull(offer)) {
      pulledCargo = nameCargo(offer);
      void placement.carry(paint(offer), props.groupChoice?.group());
    }
  };
};
