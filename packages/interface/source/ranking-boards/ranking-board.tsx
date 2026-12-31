import type { ShownRanking } from '@volt/world';
import { Show } from 'solid-js';
import { RankingChoices } from './ranking-choices.tsx';
import { RankingPager } from './ranking-pager.tsx';
import styles from './ranking-boards.module.css';
import { RankingTable, type RankingTableProps } from './ranking-table.tsx';

interface RankingBoardProps extends RankingTableProps {
  readonly isOpen: boolean;
  readonly onFold: (() => void) | undefined;
  readonly onChoose: (variableId: string) => void;
  readonly onTurn: (pageNumber: number) => void;
}

const nameRanking = ({ choices, title, variableId }: ShownRanking): string => {
  const chosen = choices.length > 1 && choices.find((choice) => choice.variableId === variableId);
  return chosen ? `${title}: ${chosen.name}` : title;
};

export const RankingBoard = (props: RankingBoardProps) => (
  <section class={styles['board']} data-folded={props.isOpen ? undefined : ''} aria-label={props.ranking.title}>
    <h2 class={styles['title']} title={nameRanking(props.ranking)}>
      <Show when={props.onFold} fallback={nameRanking(props.ranking)}>
        {(onFold) => (
          <button
            class={styles['fold']}
            type="button"
            aria-expanded={props.isOpen ? 'true' : 'false'}
            onClick={() => onFold()()}
          >
            {nameRanking(props.ranking)}
          </button>
        )}
      </Show>
    </h2>
    <Show when={props.isOpen}>
      <p class={styles['description']} title={props.ranking.description}>
        {props.ranking.description}
      </p>
      <Show when={props.ranking.choices.length > 1}>
        <RankingChoices ranking={props.ranking} onChoose={props.onChoose} />
      </Show>
      <div class={styles['content']}>
        <RankingTable ranking={props.ranking} onOpenProfile={props.onOpenProfile} />
        <RankingPager ranking={props.ranking} onTurn={props.onTurn} />
      </div>
    </Show>
  </section>
);
