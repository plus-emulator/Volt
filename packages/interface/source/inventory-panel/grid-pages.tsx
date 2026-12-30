import { createMemo, createSignal, type Element as SolidElement, Repeat, Show } from 'solid-js';
import { countPages } from '../count-pages.ts';
import styles from './grid-pages.module.css';

const PAGE_SIZE = 200;

interface GridPagesProps<Entry> {
  readonly entries: readonly Entry[];
  readonly children: (shown: () => readonly Entry[]) => SolidElement;
}

export const GridPages = <Entry,>(props: GridPagesProps<Entry>) => {
  const [chosenPage, setChosenPage] = createSignal(0);
  const pageCount = () => countPages({ total: props.entries.length, pageSize: PAGE_SIZE });
  const shownPage = () => Math.max(0, Math.min(chosenPage(), pageCount() - 1));
  const shown = createMemo(() =>
    pageCount() > 1 ? props.entries.slice(shownPage() * PAGE_SIZE, (shownPage() + 1) * PAGE_SIZE) : props.entries,
  );
  return (
    <div class={styles['paged']}>
      {props.children(shown)}
      <Show when={pageCount() > 1}>
        <nav class={styles['pages']} aria-label="Pages">
          <Repeat count={pageCount()}>
            {(page) => (
              <button
                class={styles['page']}
                type="button"
                aria-pressed={page === shownPage() ? 'true' : undefined}
                onClick={() => setChosenPage(page)}
              >
                {page}
              </button>
            )}
          </Repeat>
        </nav>
      </Show>
    </div>
  );
};
