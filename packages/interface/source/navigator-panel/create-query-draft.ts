import {
  COMPETITION_ROOMS,
  EVERY_ROOM,
  joinRoomQuery,
  type RoomFilter,
  type RoomSearch,
  splitRoomQuery,
} from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import type { RoomBrowsing } from '../navigator-controls.ts';

interface Draft {
  readonly filter: RoomFilter;
  readonly text: string;
  readonly isLeftOver: boolean;
  readonly canRepeat: boolean;
}

export interface QueryDraft {
  readonly current: Accessor<Draft>;
  readonly change: (change: Partial<Draft>) => void;
  readonly search: () => void;
  readonly chooseCategory: (category: string) => void;
}

export const createQueryDraft = ({ changeSearch, search }: RoomBrowsing): QueryDraft => {
  const [typed, setTyped] = createSignal<Draft & { readonly over: RoomSearch }>();
  const current = createMemo<Draft>(() => {
    const draft = typed();
    if (draft?.over === search()) return draft;
    const query = splitRoomQuery(search().category === COMPETITION_ROOMS ? '' : search().query);
    return { ...query, isLeftOver: false, canRepeat: query.text !== '' };
  });
  const write = (over: RoomSearch, draft: Draft): void => {
    setTyped({ ...draft, over });
  };
  return {
    current,
    change: (change) => write(search(), { ...current(), ...change }),
    search: () => {
      const { category } = search();
      const searched = category === COMPETITION_ROOMS ? EVERY_ROOM.category : category;
      changeSearch({ category: searched, query: joinRoomQuery(current()) });
    },
    chooseCategory: (category) => {
      const next = { category, query: '' };
      const { text } = current();
      write(next, { filter: '', text, isLeftOver: true, canRepeat: text !== '' });
      changeSearch(next);
    },
  };
};
