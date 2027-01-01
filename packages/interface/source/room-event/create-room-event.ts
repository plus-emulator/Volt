import {
  type CatalogueOffer,
  type CataloguePage,
  canNameEvent,
  type EventTexts,
  type ExtendedEvent,
  type NewRoomEvent,
  type PromotableRoom,
  type RoomCategory,
} from '@volt/world';
import { type Accessor, createMemo, createSignal, onCleanup } from 'solid-js';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { createShortage, type Shortage } from '../catalogue-panel/create-shortage.ts';
import type { Confirmation } from '../create-confirmation.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

export interface RoomEventPageProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: Pick<HotelControls, 'catalogue' | 'links' | 'locateImage' | 'purse' | 'room' | 'roomEvents'>;
}

type EventDraft = Omit<NewRoomEvent, 'pageId' | 'offerId' | 'isExtending'>;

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
const NO_ROOMS: readonly PromotableRoom[] = [];

const chooseId = (entries: readonly { readonly id: number }[], ...wantedIds: readonly number[]): number =>
  wantedIds.find((wantedId) => entries.some(({ id }) => id === wantedId)) ?? entries[0]?.id ?? NOTHING_CHOSEN;

const addExtendedRoom = (
  rooms: readonly PromotableRoom[],
  extended: ExtendedEvent | undefined,
): readonly PromotableRoom[] =>
  extended && rooms.every(({ id }) => id !== extended.room.id) ? [...rooms, extended.room] : rooms;

const readTexts = (extended: ExtendedEvent | undefined): EventTexts | undefined =>
  extended && { name: extended.name, text: extended.text };

const findProblem = ({ name, roomId }: EventDraft): WindowTextKey | undefined => {
  if (roomId === NOTHING_CHOSEN) return 'roomad.alert.no.available.room';
  return canNameEvent(name) ? undefined : 'roomad.alert.name.empty';
};

export const createRoomEvent = ({ controls, offer, page }: RoomEventPageProps): RoomEventForm => {
  const { purse, room, roomEvents: events } = controls;
  const { canPay, ...shortage } = createShortage(purse);
  const extended = followSource(events.roomEvents, (source) => source.extended);
  onCleanup(() => events.roomEvents.extend(undefined));
  const freeRooms = followSource(events.roomEvents, (source) => source.rooms ?? NO_ROOMS);
  const rooms = createMemo(() => addExtendedRoom(freeRooms(), extended()));
  const categories = followSource(events.roomEvents, (source) => source.categories);
  const [wanted, setWanted] = createSignal<Partial<EventDraft>>({});
  const [problem, setProblem] = createSignal<WindowTextKey>();
  const draft = createMemo<EventDraft>(() => ({
    ...EMPTY_TEXTS,
    ...readTexts(extended()),
    ...wanted(),
    roomId: chooseId(rooms(), wanted().roomId ?? NOTHING_CHOSEN, room.visit.roomId),
    categoryId: chooseId(categories(), wanted().categoryId ?? extended()?.categoryId ?? NOTHING_CHOSEN),
  }));
  const confirmation = createPurchaseConfirmation(controls.catalogue.catalogue, {
    onBought: () => {
      events.roomEvents.extend(undefined);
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
        events.commands.buy({
          ...draft(),
          name: draft().name.trim(),
          pageId: page.id,
          offerId: offer.id,
          isExtending: draft().roomId === extended()?.room.id,
        }),
      ),
  };
};
