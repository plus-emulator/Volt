import { createEffect } from 'solid-js';

const TYPING_PAUSE_MILLISECONDS = 250;

export const followSearch = <Search extends { readonly query: string }>(
  readSearch: () => Search,
  search: (wanted: Search) => void,
): void =>
  createEffect(readSearch, (wanted) => {
    const timer = setTimeout(() => search(wanted), wanted.query === '' ? 0 : TYPING_PAUSE_MILLISECONDS);
    return () => clearTimeout(timer);
  });
