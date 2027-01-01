import { For, Show } from 'solid-js';
import { createClock } from '../create-clock.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './ranking-boards.module.css';
import { hasRankingPage, listRankingRows, type PagedRanking } from './ranking-pages.ts';
import { RankingRowCells } from './ranking-row-cells.tsx';
import { MILLISECONDS_PER_MINUTE } from './write-ranking-fact.ts';

export interface RankingTableProps {
  readonly ranking: PagedRanking;
  readonly onOpenProfile: (accountId: number) => void;
}

const COLUMN_WIDTHS = ['4.375rem', '5.625rem', '7.5rem', '10.625rem'];

export const RankingTable = (props: RankingTableProps) => {
  const text = useWiredTexts();
  const now = createClock(MILLISECONDS_PER_MINUTE);
  const lack = (): string | undefined => {
    const { choices, rowCount } = props.ranking;
    if (choices.length === 0 || rowCount === 0) return text('wiredfurni.variable_leaderboard.no_entries');
    return hasRankingPage(props.ranking) ? undefined : text('wiredfurni.variable_leaderboard.loading');
  };
  return (
    <div class={styles['rows']} style={{ '--row-count': props.ranking.pageSize }}>
      <div class={styles['sheet']}>
        <span class={[styles['bar'], styles['heads']]} />
        <table class={styles['table']}>
          <thead>
            <tr>
              <th class={styles['rank']}>#</th>
              <For each={props.ranking.columns} keyed={false}>
                {(column) => (
                  <th
                    data-fact={column().fact}
                    title={column().title}
                    style={{ 'inline-size': COLUMN_WIDTHS[column().width] }}
                  >
                    {column().title}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={lack() ? [] : listRankingRows(props.ranking)} keyed={false}>
              {(row) => (
                <RankingRowCells
                  row={row()}
                  columns={props.ranking.columns}
                  now={now()}
                  onOpenProfile={props.onOpenProfile}
                />
              )}
            </For>
          </tbody>
        </table>
        <Show when={lack()}>{(words) => <p class={styles['notice']}>{words()}</p>}</Show>
      </div>
    </div>
  );
};
