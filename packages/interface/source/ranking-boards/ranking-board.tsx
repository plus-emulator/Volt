import { Show } from 'solid-js';
import styles from './ranking-boards.module.css';
import { RankingChoices } from './ranking-choices.tsx';
import { RankingPager } from './ranking-pager.tsx';
import { RankingTable, type RankingTableProps } from './ranking-table.tsx';

interface RankingBoardProps extends RankingTableProps {
  readonly isOpen: boolean;
  readonly onFold: (() => void) | undefined;
  readonly onChoose: (variableId: string) => void;
  readonly onTurn: (pageNumber: number) => void;
}

export const RankingBoard = (props: RankingBoardProps) => {
  const hasChoice = () => props.ranking.choices.length > 1;
  const title = (): string => {
    const { choices, title: name, variableId } = props.ranking;
    const chosen = hasChoice() && choices.find((choice) => choice.variableId === variableId);
    return chosen ? `${name}: ${chosen.name}` : name;
  };
  return (
    <section class={styles['board']} aria-label={props.ranking.title}>
      <header class={styles['header']} data-has-choice={hasChoice() && props.isOpen ? '' : undefined}>
        <h2 class={styles['title']} title={title()}>
          <Show when={props.onFold} fallback={title()}>
            {(fold) => (
              <button
                class={styles['fold']}
                type="button"
                aria-expanded={props.isOpen ? 'true' : 'false'}
                onClick={() => fold()()}
              >
                {title()}
              </button>
            )}
          </Show>
        </h2>
        <Show when={props.isOpen}>
          <p class={styles['description']}>{props.ranking.description}</p>
          <Show when={hasChoice()}>
            <RankingChoices ranking={props.ranking} onChoose={props.onChoose} />
          </Show>
        </Show>
      </header>
      <Show when={props.isOpen}>
        <div class={styles['content']}>
          <RankingTable ranking={props.ranking} onOpenProfile={props.onOpenProfile} />
          <RankingPager ranking={props.ranking} onTurn={props.onTurn} />
        </div>
      </Show>
    </section>
  );
};
