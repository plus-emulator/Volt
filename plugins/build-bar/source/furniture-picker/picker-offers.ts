import type { PluginApi } from '@volt/plugin-api';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import type { SlotDescriber } from '../slot-describer.ts';
import { createSlot } from '../slot-furniture.ts';

const SHORTEST_SEARCH = 2;
const ANY_SLOT = 0;

export interface PickerOffer {
  readonly offerId: number;
  readonly pageId: number;
  readonly title: string;
  readonly iconUrl: string;
}

const keepEachOnce = (offers: readonly PickerOffer[]): readonly PickerOffer[] => [
  ...new Map(offers.map((offer) => [offer.offerId, offer])).values(),
];

export type PickerOffers = ReturnType<typeof createPickerOffers>;

export const createPickerOffers = ({ warehouse }: PluginApi, describe: SlotDescriber) => {
  const [typed, setTyped] = createSignal('');
  const [chosenPageId, setChosenPageId] = createSignal<number>();
  const needle = createMemo(() => typed().trim().toLowerCase());
  const isSearching = createMemo(() => needle().length >= SHORTEST_SEARCH);
  const pages = createMemo(() => warehouse.loadPages());
  const pageId: Accessor<number | undefined> = () => chosenPageId() ?? pages()[0]?.id;

  const pageOffers = createMemo(async (): Promise<readonly PickerOffer[]> => {
    const shownPageId = pageId();
    if (shownPageId === undefined || isSearching()) return [];
    const furniture = await warehouse.loadPageFurniture(shownPageId);
    return furniture.map((item) => ({
      offerId: item.offerId,
      pageId: shownPageId,
      ...describe(createSlot(ANY_SLOT, item)),
    }));
  });
  const pageIds = createMemo(
    () => new Map(pages().flatMap(({ id, offerIds }) => offerIds.map((offerId): [number, number] => [offerId, id]))),
  );
  const offerTitles = createMemo(async () => (isSearching() ? warehouse.loadOfferTitles() : []));
  const foundOffers = createMemo(() =>
    offerTitles().flatMap((offer) => {
      const { className, iconUrl, offerId } = offer;
      const foundPageId = pageIds().get(offerId);
      const isFound = `${offer.searched}\n${className.toLowerCase()}`.includes(needle());
      return isFound && foundPageId !== undefined
        ? [{ offerId, pageId: foundPageId, title: offer.title, iconUrl }]
        : [];
    }),
  );

  return {
    typed,
    setTyped,
    isSearching,
    pages,
    pageId,
    setPageId: setChosenPageId,
    offers: createMemo(() => keepEachOnce(isSearching() ? foundOffers() : pageOffers())),
  };
};
