import { listRankingRows, type ShownRanking } from '@volt/world';
import { For } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './ranking-boards.module.css';
import { RankingRowCells } from './ranking-row-cells.tsx';

export interface RankingTableProps {
  readonly ranking: ShownRanking;
  readonly onOpenProfile: (accountId: number) => void;
}

const COLUMN_WIDTHS = ['4.375rem', '5.625rem', '7.5rem', '10.625rem'];

export const RankingTable = (props: RankingTableProps) => {
  const readText = useWindowTexts();
  const describeLack = (): string => {
    const { choices, rowCount } = props.ranking;
    if (choices.length === 0 || rowCount === 0) return readText('wiredfurni.variable_leaderboard.no_entries');
    return rowCount === undefined ? readText('wiredfurni.variable_leaderboard.loading') : '';
  };
  return (
    <div class={styles['rows']} style={{ '--row-count': props.ranking.pageSize }}>
      <table class={styles['table']}>
        <thead>
          <tr>
            <th class={styles['rank']}>#</th>
            <For each={props.ranking.columns} keyed={false}>
              {(column) => (
                <th
                  style={{ 'inline-size': COLUMN_WIDTHS[column().width] }}
                  title={column().title}
                  data-fact={column().fact}
                >
                  {column().title}
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody>
          <For each={listRankingRows(props.ranking)}>
            {(row) => <RankingRowCells row={row} columns={props.ranking.columns} onOpenProfile={props.onOpenProfile} />}
          </For>
        </tbody>
      </table>
      <p class={styles['notice']}>{describeLack()}</p>
    </div>
  );
};
