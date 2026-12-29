import type { RankingColumn, RankingRow } from '@volt/world';
import { For, Show } from 'solid-js';
import { PlayerFace } from '../player-face/player-face.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './ranking-boards.module.css';
import { writeRankingFact } from './write-ranking-fact.ts';

interface RankingRowCellsProps {
  readonly row: RankingRow;
  readonly columns: readonly RankingColumn[];
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

const RankedPlayer = (props: Omit<RankingRowCellsProps, 'columns'>) => (
  <Show when={props.row.name} fallback="Unknown player">
    <button
      class={styles['player']}
      type="button"
      aria-label={props.row.name}
      onClick={() => props.onOpenProfile(props.row.accountId)}
    >
      <span class={styles['face']}>
        <PlayerFace figure={props.row.figure} loadPortrait={props.loadPortrait} />
      </span>
      <span class={styles['name']}>{props.row.name}</span>
    </button>
  </Show>
);

export const RankingRowCells = (props: RankingRowCellsProps) => (
  <tr>
    <td class={styles['rank']}>{props.row.rank}</td>
    <For each={props.columns} keyed={false}>
      {(column) => (
        <td title={writeRankingFact(props.row, column().fact)}>
          <Show when={column().fact === 'name'} fallback={writeRankingFact(props.row, column().fact)}>
            <RankedPlayer {...props} />
          </Show>
        </td>
      )}
    </For>
  </tr>
);
