import { type Accessor, createSignal, onCleanup, untrack } from 'solid-js';

interface Searching {
  readonly isSearching: Accessor<boolean>;
  readonly start: () => void;
}

const LONGEST_SEARCH_MILLISECONDS = 10_000;

export const createSearching = (reply: Accessor<unknown>): Searching => {
  const [search, setSearch] = createSignal<{ readonly previousReply: unknown }>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const isSearching = (): boolean => {
    const current = search();
    return current !== undefined && current.previousReply === reply();
  };
  const start = (): void => {
    clearTimeout(timer);
    setSearch({ previousReply: untrack(reply) });
    timer = setTimeout(() => setSearch(undefined), LONGEST_SEARCH_MILLISECONDS);
  };

  onCleanup(() => clearTimeout(timer));
  return { isSearching, start };
};
