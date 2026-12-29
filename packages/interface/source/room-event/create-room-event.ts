import { type CatalogueOffer, type CataloguePage, type NewRoomEvent, SHORTEST_EVENT_NAME } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import type { Confirmation } from '../create-confirmation.ts';
import { describeShortage } from '../describe-shortage.ts';

export interface RoomEventPageProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
}

type EventDraft = Omit<NewRoomEvent, 'pageId' | 'offerId'>;

export interface RoomEventForm {
  readonly confirmation: Confirmation;
  readonly draft: Accessor<EventDraft>;
  readonly change: (changes: Partial<EventDraft>) => void;
  readonly canStart: Accessor<boolean>;
  readonly ask: () => void;
  readonly buy: () => void;
}

const SUCCESS_NOTICE = 'Your event has started.';
const EMPTY_DRAFT: EventDraft = { roomId: 0, categoryId: 0, name: '', text: '' };

export const createRoomEvent = ({ controls, offer, page }: RoomEventPageProps): RoomEventForm => {
  const { catalogue, events, purse } = controls;
  const [draft, setDraft] = createSignal(EMPTY_DRAFT);
  const confirmation = createPurchaseConfirmation(catalogue, {
    successNotice: SUCCESS_NOTICE,
    onBought: () => {
      setDraft(EMPTY_DRAFT);
      events.commands.requestRooms();
    },
  });
  return {
    confirmation,
    draft,
    change: (changes) => setDraft((current) => ({ ...current, ...changes })),
    canStart: () => {
      const { categoryId, name, roomId } = draft();
      return roomId > 0 && categoryId > 0 && name.trim().length >= SHORTEST_EVENT_NAME;
    },
    ask: () => confirmation.ask(describeShortage(purse, offer)),
    buy: () =>
      confirmation.send(() =>
        events.commands.buy({ ...draft(), name: draft().name.trim(), pageId: page.id, offerId: offer.id }),
      ),
  };
};
