import { listRankingRows, type ShownRanking } from '@volt/world';
import { For, Show } from 'solid-js';
import { PageTurner } from '../page-turner/page-turner.tsx';
import type { RoomView } from '../room-view.ts';
import { SelectField } from '../select-field/select-field.tsx';
import styles from './ranking-boards.module.css';
import { RankingRowCells } from './ranking-row-cells.tsx';

interface RankingBoardProps {
  readonly ranking: ShownRanking;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onChoose: (variableId: string) => void;
  readonly onTurn: (pageNumber: number) => void;
  readonly onOpenProfile: (accountId: number) => void;
}

const COLUMN_WIDTHS = ['4.375rem', '5.625rem', '7.5rem', '10.625rem'];

const describeLack = ({ choices, rowCount }: ShownRanking): string => {
  if (choices.length === 0 || rowCount === 0) return 'No entries';
  return rowCount === undefined ? 'Loading…' : '';
};

export const RankingBoard = (props: RankingBoardProps) => {
  const choices = () => props.ranking.choices.map(({ name, variableId }) => ({ title: name, value: variableId }));
  return (
    <section class={styles['board']} aria-label={props.ranking.title}>
      <h2 class={styles['title']}>{props.ranking.title}</h2>
      <Show when={props.ranking.description}>
        <p class={styles['description']}>{props.ranking.description}</p>
      </Show>
      <Show when={choices().length > 1}>
        <SelectField
          title="Variable"
          isTitleHidden
          options={choices()}
          value={props.ranking.variableId}
          onChange={props.onChoose}
        />
      </Show>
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
      <PageTurner pageNumber={props.ranking.pageNumber} pageCount={props.ranking.pageCount} onTurn={props.onTurn} />
    </section>
  );
};
