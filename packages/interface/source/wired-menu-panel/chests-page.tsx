import type { WiredTransaction } from '@volt/world';
import { createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import { ChestLocks } from './chest-locks.tsx';
import styles from './chests-page.module.css';
import { listTransactionColumns } from '../transactions-window/list-transaction-columns.ts';
import { repeatRequest } from './repeat-request.ts';
import type { WiredPageProps } from './wired-page-props.ts';
import parts from './wired-parts.module.css';

const MILLISECONDS_BETWEEN_REQUESTS = 20_000;
const NEWEST = { pageNumber: 1, pageSize: 10 };

export const ChestsPage = (props: WiredPageProps<'profile' | 'room' | 'wired' | 'wiredChests'>) => {
  const text = useWiredTexts();
  const { chests, commands } = props.controls.wiredChests;
  const received = followSource(chests, ({ content }) => content.transactions);
  const rows = createMemo((previous: readonly WiredTransaction[] = []) => {
    const page = received();
    return page && page.chestId === undefined && page.pageSize === NEWEST.pageSize ? page.transactions : previous;
  });
  const columns = createMemo(() =>
    listTransactionColumns({ text, place: 'menu', openProfile: props.controls.profile.commands.open }),
  );
  repeatRequest(
    () => undefined,
    () => commands.requestTransactions(undefined, NEWEST),
    MILLISECONDS_BETWEEN_REQUESTS,
  );
  return (
    <div class={styles['page']}>
      <ChestLocks controls={props.controls} />
      <section class={styles['transactions']}>
        <h4 class={[parts['heading'], styles['heading']]}>
          {text('wiredmenu.chests.room_logs')}
          <span class={styles['note']}>{text('wiredmenu.chests.room_logs.extra')}</span>
        </h4>
        <WiredTable
          label={text('wiredmenu.chests.room_logs')}
          columns={[columns().type, columns().username, columns().withdraws, columns().deposits]}
          rows={rows()}
          isDisabled={rows().length === 0}
        />
      </section>
      <div class={styles['commands']}>
        <PushButton onPress={() => props.onOpenWindow({ hasTransactions: true })}>
          {text('wiredmenu.chests.room_logs.view_detail')}
        </PushButton>
      </div>
    </div>
  );
};
