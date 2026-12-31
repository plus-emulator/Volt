import { joinRoomQuery, type Navigator, type RoomFilter, type RoomSearch, splitRoomQuery } from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';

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

export const createQueryDraft = (navigator: Navigator): QueryDraft => {
  const search = followSource(navigator, (source) => source.search);
  const [typed, setTyped] = createSignal<Draft & { readonly over: RoomSearch }>();
  const current = createMemo<Draft>(() => {
    const draft = typed();
    if (draft?.over === search()) return draft;
    const query = splitRoomQuery(search().query);
    return { ...query, isLeftOver: false, canRepeat: query.text !== '' };
  });
  const write = (over: RoomSearch, draft: Draft): void => {
    setTyped({ ...draft, over });
  };
  return {
    current,
    change: (change) => write(search(), { ...current(), ...change }),
    search: () => navigator.changeSearch({ category: search().category, query: joinRoomQuery(current()) }),
    chooseCategory: (category) => {
      const next = { category, query: '' };
      const { text } = current();
      write(next, { filter: '', text, isLeftOver: true, canRepeat: text !== '' });
      navigator.changeSearch(next);
    },
  };
};
