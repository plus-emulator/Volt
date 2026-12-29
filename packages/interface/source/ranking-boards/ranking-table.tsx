import { listRankingRows, type ShownRanking } from '@volt/world';
import { For } from 'solid-js';
import type { RoomView } from '../room-view.ts';
import styles from './ranking-boards.module.css';
import { RankingRowCells } from './ranking-row-cells.tsx';

export interface RankingTableProps {
  readonly ranking: ShownRanking;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

const COLUMN_WIDTHS = ['4.375rem', '5.625rem', '7.5rem', '10.625rem'];

const describeLack = ({ choices, rowCount }: ShownRanking): string => {
  if (choices.length === 0 || rowCount === 0) return 'No entries';
  return rowCount === undefined ? 'Loading…' : '';
};

export const RankingTable = (props: RankingTableProps) => (
  <div class={styles['rows']} style={{ '--row-count': props.ranking.pageSize }}>
    <table class={styles['table']}>
      <thead>
        <tr>
          <th class={styles['rank']}>#</th>
          <For each={props.ranking.columns} keyed={false}>
            {(column) => <th style={{ 'inline-size': COLUMN_WIDTHS[column().width] }}>{column().title}</th>}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={listRankingRows(props.ranking)}>
          {(row) => (
            <RankingRowCells
              row={row}
              columns={props.ranking.columns}
              loadPortrait={props.loadPortrait}
              onOpenProfile={props.onOpenProfile}
            />
          )}
        </For>
      </tbody>
    </table>
    <p class={styles['notice']}>{describeLack(props.ranking)}</p>
  </div>
);
