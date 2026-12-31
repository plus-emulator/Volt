import { type CatalogueOffer, type CataloguePage, canNameEvent, type NewRoomEvent } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { createShortage } from '../catalogue-panel/create-shortage.ts';

export interface RoomEventPageProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
}

type EventDraft = Omit<NewRoomEvent, 'pageId' | 'offerId'>;

export interface RoomEventForm {
  readonly draft: Accessor<EventDraft>;
  readonly change: (changes: Partial<EventDraft>) => void;
}

const DRAFT_REFUSALS = {
  room: 'roomad.alert.no.available.room',
  name: 'roomad.alert.name.empty',
} as const;

export const createRoomEvent = (
  { controls, offer, page }: RoomEventPageProps,
  readFirst: () => Partial<EventDraft>,
) => {
  const { catalogue, events, purse } = controls;
  const { canPay, ...shortage } = createShortage(purse);
  const [changes, setChanges] = createSignal<Partial<EventDraft>>({});
  const [refusal, setRefusal] = createSignal<(typeof DRAFT_REFUSALS)[keyof typeof DRAFT_REFUSALS]>();
  const draft = (): EventDraft => ({ roomId: 0, categoryId: 0, name: '', text: '', ...readFirst(), ...changes() });
  const findRefusal = (): keyof typeof DRAFT_REFUSALS | undefined => {
    if (draft().roomId === 0) return 'room';
    return canNameEvent(draft().name) ? undefined : 'name';
  };
  const confirmation = createPurchaseConfirmation(catalogue, {
    onBought: () => {
      setChanges({});
      events.commands.requestRooms();
    },
  });
  return {
    confirmation,
    draft,
    change: (changed: Partial<EventDraft>): void => {
      setChanges((current) => ({ ...current, ...changed }));
    },
    refusal,
    forgetRefusal: () => setRefusal(undefined),
    shortage,
    ask: (): void => {
      const found = findRefusal();
      if (found) setRefusal(DRAFT_REFUSALS[found]);
      else if (canPay(offer)) confirmation.ask();
    },
    buy: (): void =>
      confirmation.send(() =>
        events.commands.buy({ ...draft(), name: draft().name.trim(), pageId: page.id, offerId: offer.id }),
      ),
  };
};
