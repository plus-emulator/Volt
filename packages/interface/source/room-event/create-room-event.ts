import {
  type CatalogueOffer,
  type CataloguePage,
  canNameEvent,
  type EventTexts,
  type NewRoomEvent,
  type PromotableRoom,
  type RoomCategory,
} from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { createShortage, type Shortage } from '../catalogue-panel/create-shortage.ts';
import type { Confirmation } from '../create-confirmation.ts';
import { followSource } from '../follow-source.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

export interface RoomEventPageProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
}

type EventDraft = Omit<NewRoomEvent, 'pageId' | 'offerId'>;

export interface RoomEventForm {
  readonly confirmation: Confirmation;
  readonly rooms: Accessor<readonly PromotableRoom[]>;
  readonly categories: Accessor<readonly RoomCategory[]>;
  readonly draft: Accessor<EventDraft>;
  readonly problem: Accessor<WindowTextKey | undefined>;
  readonly shortage: Shortage;
  readonly change: (changes: Partial<EventDraft>) => void;
  readonly ask: () => void;
  readonly forgetProblem: () => void;
  readonly buy: () => void;
}

const EMPTY_TEXTS: EventTexts = { name: '', text: '' };
const NOTHING_CHOSEN = 0;

const chooseId = (entries: readonly { readonly id: number }[], ...wantedIds: readonly number[]): number =>
  wantedIds.find((wantedId) => entries.some(({ id }) => id === wantedId)) ?? entries[0]?.id ?? NOTHING_CHOSEN;

const findProblem = ({ name, roomId }: EventDraft): WindowTextKey | undefined => {
  if (roomId === NOTHING_CHOSEN) return 'roomad.alert.no.available.room';
  return canNameEvent(name) ? undefined : 'roomad.alert.name.empty';
};

export const createRoomEvent = ({ controls, offer, page }: RoomEventPageProps): RoomEventForm => {
  const { catalogue, events, purse } = controls;
  const { canPay, ...shortage } = createShortage(purse);
  const rooms = followSource(events.roomEvents, (source) => source.rooms ?? []);
  const categories = followSource(events.roomEvents, (source) => source.categories);
  const [wanted, setWanted] = createSignal<Partial<EventDraft>>({});
  const [problem, setProblem] = createSignal<WindowTextKey>();
  const draft = createMemo<EventDraft>(() => ({
    ...EMPTY_TEXTS,
    ...wanted(),
    roomId: chooseId(rooms(), wanted().roomId ?? NOTHING_CHOSEN, events.room.visit.roomId),
    categoryId: chooseId(categories(), wanted().categoryId ?? NOTHING_CHOSEN),
  }));
  const confirmation = createPurchaseConfirmation(catalogue, {
    onBought: () => {
      setWanted((current) => ({ ...current, ...EMPTY_TEXTS }));
      events.commands.requestRooms();
    },
  });
  return {
    confirmation,
    rooms,
    categories,
    draft,
    problem,
    shortage,
    change: (changes) => setWanted((current) => ({ ...current, ...changes })),
    ask: () => {
      const found = findProblem(draft());
      if (found) setProblem(found);
      else if (canPay(offer)) confirmation.ask();
    },
    forgetProblem: () => setProblem(undefined),
    buy: () =>
      confirmation.send(() =>
        events.commands.buy({ ...draft(), name: draft().name.trim(), pageId: page.id, offerId: offer.id }),
      ),
  };
};
