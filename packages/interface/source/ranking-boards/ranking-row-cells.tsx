import type { RankingColumn, RankingRow } from '@volt/world';
import { For, Show } from 'solid-js';
import { PlayerFace } from '../player-face/player-face.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './ranking-boards.module.css';
import { writeRankingFact } from './write-ranking-fact.ts';

interface RankingRowCellsProps {
  readonly row: RankingRow;
  readonly columns: readonly RankingColumn[];
  readonly now: number;
  readonly onOpenProfile: (accountId: number) => void;
}

const RankedPlayer = (props: Pick<RankingRowCellsProps, 'row' | 'onOpenProfile'>) => (
  <Show when={props.row.name}>
    <button
      class={styles['player']}
      type="button"
      aria-label={props.row.name}
      onClick={() => props.onOpenProfile(props.row.accountId)}
    >
      <span class={styles['face']}>
        <PlayerFace figure={props.row.figure} />
      </span>
      <span class={styles['name']}>{props.row.name}</span>
    </button>
  </Show>
);

export const RankingRowCells = (props: RankingRowCellsProps) => {
  const text = useWiredTexts();
  const write = ({ fact }: RankingColumn): string => writeRankingFact(props.row, fact, { now: props.now, text });
  return (
    <tr>
      <td class={styles['rank']}>{props.row.rank}</td>
      <For each={props.columns} keyed={false}>
        {(column) => (
          <td title={write(column())}>
            <Show when={column().fact === 'name'} fallback={write(column())}>
              <RankedPlayer row={props.row} onOpenProfile={props.onOpenProfile} />
            </Show>
          </td>
        )}
      </For>
    </tr>
  );
};
