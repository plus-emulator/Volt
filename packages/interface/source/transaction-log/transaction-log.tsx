import { createEffect, createSignal, Show } from 'solid-js';
import { countPages } from '../count-pages.ts';
import { followSource } from '../follow-source.ts';
import { NotedLine } from '../noted-line/noted-line.tsx';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import { describeExchange, describeOrigin } from './describe-transaction.ts';
import styles from './transaction-log.module.css';

interface TransactionLogProps {
  readonly controls: WiredChestControls;
  readonly chestId?: number;
}

const FIRST_PAGE = 1;
const PAGE_SIZE = 50;
const ROW_HEIGHT = 44;

export const TransactionLog = (props: TransactionLogProps) => {
  const { chests, commands } = props.controls;
  const [wantedPage, setWantedPage] = createSignal(FIRST_PAGE);
  const page = followSource(chests, ({ content: { transactions } }) =>
    transactions?.chestId === props.chestId && transactions?.pageSize === PAGE_SIZE ? transactions : undefined,
  );
  createEffect(
    () => ({ chestId: props.chestId, pageNumber: wantedPage() }),
    ({ chestId, pageNumber }) => commands.requestTransactions(chestId, { pageNumber, pageSize: PAGE_SIZE }),
  );
  return (
    <Show when={page()} fallback={<p class={styles['text']}>Loading the transactions…</p>}>
      {(shown) => (
        <div class={styles['log']}>
          <div class={styles['list']}>
            <Show when={shown().transactions.length > 0} fallback={<p class={styles['text']}>No transactions yet.</p>}>
              <VirtualGrid entries={shown().transactions} cellHeight={ROW_HEIGHT}>
                {(transaction) => (
                  <NotedLine title={describeExchange(transaction())} note={describeOrigin(transaction())}>
                    {describeExchange(transaction())}
                  </NotedLine>
                )}
              </VirtualGrid>
            </Show>
          </div>
          <PageTurner
            pageNumber={shown().pageNumber - FIRST_PAGE}
            pageCount={countPages(shown())}
            onTurn={(pageNumber) => setWantedPage(pageNumber + FIRST_PAGE)}
          />
        </div>
      )}
    </Show>
  );
};
