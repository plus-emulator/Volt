import type { TransactionPage } from '@volt/world';
import { createMemo, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { FIRST_PAGE } from '../wired-list/page-field.tsx';
import { WiredPager } from '../wired-list/wired-pager.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { createPageTurning } from './create-page-turning.ts';
import { listTransactionColumns } from './list-transaction-columns.ts';
import { TransactionsTop } from './transactions-top.tsx';
import styles from './transactions-window.module.css';

interface TransactionsWindowProps {
  readonly controls: Pick<HotelControls, 'profile' | 'room' | 'wiredChests'>;
  readonly chestId?: number;
  readonly onClose: () => void;
}

const PAGE_SIZE = 25;
const TRANSACTIONS_RULES: WindowRules = {
  size: [880, 391],
  place: 'center',
  margins: [33, 1, 1],
  resize: { height: [391, 700] },
};

export const TransactionsWindow = (props: TransactionsWindowProps) => {
  const text = useWiredTexts();
  const { room } = props.controls;
  const { open: openProfile } = props.controls.profile.commands;
  const { chests, commands } = props.controls.wiredChests;
  const received = followSource(chests, ({ content }) => content.transactions);
  const page = createMemo((previous: TransactionPage | undefined) => {
    const newest = received();
    return newest?.chestId === props.chestId && newest?.pageSize === PAGE_SIZE ? newest : previous;
  });
  const { isSearching, turn } = createPageTurning(page, (pageNumber) =>
    commands.requestTransactions(props.chestId, { pageNumber, pageSize: PAGE_SIZE }),
  );
  const columns = createMemo(() => listTransactionColumns({ text, place: 'window', openProfile }));
  onSettled(() => turn(FIRST_PAGE));
  return (
    <Panel title={text('wiredchests.logs.title')} rules={TRANSACTIONS_RULES} onClose={props.onClose}>
      <div class={styles['window']}>
        <TransactionsTop
          chestId={props.chestId}
          roomId={room.visit.roomId}
          isSearching={isSearching()}
          onRefresh={() => turn(page()?.pageNumber ?? FIRST_PAGE)}
        />
        <div class={styles['list']}>
          <WiredTable
            label={text('wiredchests.logs.title')}
            columns={[
              columns().type,
              columns().timestamp,
              columns().username,
              columns().withdraws,
              columns().deposits,
              columns().chests,
            ]}
            rows={page()?.transactions ?? []}
          />
        </div>
        <WiredPager textKey="wiredchests.logs.bottom_text" countName="transaction_count" page={page()} onTurn={turn} />
      </div>
    </Panel>
  );
};
